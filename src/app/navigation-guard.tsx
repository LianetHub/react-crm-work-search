import { Text } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { useBlocker } from 'react-router-dom';
import { FloppyDiskIcon, TrashIcon } from '@phosphor-icons/react';
import { AccountLeaveDialog } from '@/features/accounts';
import { Dialog } from '@/shared/ui/dialog';

import {
    NavigationGuardContext as Context,
    type DraftGuard,
} from './hooks/use-navigation-guard';
import styles from './navigation-guard.module.scss';

/** One active editor; router navigation and explicit session actions share its guard. */
export function NavigationGuardProvider({ children }: { children: ReactNode }) {
    const active = useRef<DraftGuard | null>(null);
    const [action, setAction] = useState<{ run: () => void }>();
    const [saving, setSaving] = useState(false);
    const [busy, setBusy] = useState(false);
    const [subject, setSubject] = useState<DraftGuard['subject']>();
    const [clearConfirmation, setClearConfirmation] = useState(false);
    const [error, setError] = useState('');
    const blocker = useBlocker(({ currentLocation, nextLocation }) => {
        const editor = active.current;
        if (
            editor?.preserveDraftOnSearchChange &&
            !editor.busy &&
            currentLocation.pathname === nextLocation.pathname
        ) {
            return false;
        }
        return Boolean(editor?.dirty || editor?.busy);
    });
    const register = useCallback((guard: DraftGuard) => {
        active.current = guard;
        setBusy(guard.busy);
        setSubject(guard.subject);

        return () => {
            if (active.current === guard) {
                active.current = null;
            }
        };
    }, []);
    const request = useCallback((run: () => void) => {
        if (active.current?.dirty || active.current?.busy) {
            setAction({ run });
        } else {
            run();
        }
    }, []);
    useEffect(() => {
        const unload = (event: BeforeUnloadEvent) => {
            if (!active.current?.dirty && !active.current?.busy) {
                return;
            }
            event.preventDefault();
            event.returnValue = '';
        };
        window.addEventListener('beforeunload', unload);

        return () => window.removeEventListener('beforeunload', unload);
    }, []);

    function stay() {
        setClearConfirmation(false);
        setError('');
        setAction(undefined);
        if (blocker.state === 'blocked') {
            blocker.reset();
        }
    }

    function proceed() {
        const queued = action;
        setAction(undefined);
        setError('');
        setClearConfirmation(false);
        if (blocker.state === 'blocked') {
            blocker.proceed();
        }
        queued?.run();
    }

    async function saveAndProceed(confirmedClear = false) {
        if (saving || active.current?.busy) {
            return;
        }
        if (
            (active.current?.clearRequired ||
                active.current?.confirmBeforeSave) &&
            !confirmedClear
        ) {
            setClearConfirmation(true);

            return;
        }
        setSaving(true);
        setError('');
        try {
            if (await active.current?.save()) {
                proceed();
            } else {
                setError(
                    active.current?.subject === 'changes' ||
                        active.current?.subject === 'application-settings'
                        ? 'Не все изменения сохранены. Повторите сохранение или останьтесь на странице.'
                        : 'Заметка не сохранена. Текст остался в поле. Повторите сохранение или останьтесь на странице.',
                );
            }
        } catch {
            setError(
                'Не удалось сохранить изменения. Черновик остался на странице.',
            );
        } finally {
            setSaving(false);
        }
    }

    function getUnsavedChangesText() {
        switch (subject) {
            case 'application-settings':
                return 'Настройки не сохранены. Сохраните изменения перед уходом или продолжите без сохранения.';
            case 'changes':
                return 'Статус или заметка не сохранены. Сохраните изменения перед уходом или продолжите без сохранения.';
            default:
                return 'Заметка не сохранена. Сохраните её перед уходом или продолжите без сохранения.';
        }
    }

    function getDecisionLeaveText() {
        if (subject === 'import') {
            if (busy) {
                return 'Операция выполняется. Дождитесь её завершения.';
            }

            return 'Данные резюме ещё не сохранены. Если уйти, введённые данные будут потеряны.';
        }
        if (busy) {
            return 'Решение сохраняется. Дождитесь завершения операции.';
        }

        return 'Телефон или комментарий изменены. При уходе несохранённый текст будет потерян; решение по резюме не изменится.';
    }

    function renderLeaveDialog() {
        if (subject === 'account') {
            return (
                <AccountLeaveDialog
                    busy={busy}
                    onClose={stay}
                    onLeave={() => {
                        active.current?.discard();
                        proceed();
                    }}
                />
            );
        }
        if (subject === 'settings') {
            return (
                <Dialog
                    backdrop
                    panelClassName={styles.settings}
                    title={
                        busy ? 'Дождитесь сохранения' : 'Уйти без сохранения?'
                    }
                    text={
                        busy
                            ? 'Операция выполняется. Дождитесь её завершения.'
                            : 'Изменения возраста и источников ещё не сохранены.'
                    }
                    cancelLabel="Остаться"
                    onClose={stay}
                    confirmLabel="Уйти без сохранения"
                    confirmVariant="dangerSoft"
                    confirmIcon={
                        <TrashIcon className="crm-element crm-icon" size={20} />
                    }
                    confirmDisabled={busy}
                    onConfirm={() => {
                        active.current?.discard();
                        proceed();
                    }}
                >
                    <Text as="p" className="crm-element crm-text">
                        Остаться — продолжить редактирование. Уйти — сбросить
                        несохранённое.
                    </Text>
                </Dialog>
            );
        }
        if (subject === 'moderation' || subject === 'import') {
            return (
                <Dialog
                    backdrop
                    mobileLayout="stacked"
                    icon="warning"
                    title={
                        busy ? 'Дождитесь сохранения' : 'Выйти без сохранения?'
                    }
                    text={getDecisionLeaveText()}
                    cancelLabel="Остаться"
                    onClose={stay}
                    confirmLabel="Выйти без сохранения"
                    confirmVariant="dangerSoft"
                    confirmDisabled={busy}
                    onConfirm={() => {
                        active.current?.discard();
                        proceed();
                    }}
                />
            );
        }
        if (clearConfirmation) {
            return (
                <Dialog
                    backdrop
                    mobileLayout="stacked"
                    icon="warning"
                    title={
                        subject === 'application-settings'
                            ? 'Подтвердить изменение настроек?'
                            : 'Очистить личную заметку?'
                    }
                    text={
                        subject === 'application-settings'
                            ? 'Удаление контакта отключит обращения в поддержку. Изменение назначения или отключение Telegram отменит ожидающие отправки. Уже начатый запрос может завершиться.'
                            : 'Текст заметки будет удалён, затем откроется выбранная страница.'
                    }
                    cancelLabel="Отмена"
                    onClose={() => setClearConfirmation(false)}
                    confirmLabel={
                        subject === 'application-settings'
                            ? 'Сохранить и перейти'
                            : 'Очистить и перейти'
                    }
                    confirmVariant="dangerSoft"
                    confirmIcon={
                        <TrashIcon className="crm-element crm-icon" size={20} />
                    }
                    actionsDisabled={saving}
                    onConfirm={() => void saveAndProceed(true)}
                >
                    {error && <ToastNotice title={error} tone="danger" />}
                </Dialog>
            );
        }

        return (
            <Dialog
                backdrop
                mobileLayout="stacked"
                panelClassName={styles.unsaved}
                title="Сохранить изменения?"
                icon="warning"
                text={getUnsavedChangesText()}
                cancelLabel="Остаться"
                onClose={stay}
                confirmLabel="Сохранить и перейти"
                confirmIcon={
                    <FloppyDiskIcon
                        className="crm-element crm-icon"
                        size={20}
                    />
                }
                onConfirm={() => void saveAndProceed()}
                actionsDisabled={saving || busy}
                confirmDisabled={busy}
                extraAction={{
                    label: 'Не сохранять',
                    onClick: () => {
                        active.current?.discard();
                        proceed();
                    },
                }}
            >
                {error && <ToastNotice title={error} tone="danger" />}
            </Dialog>
        );
    }

    return (
        <Context.Provider value={{ register, request }}>
            {children}
            {(action || blocker.state === 'blocked') && renderLeaveDialog()}
        </Context.Provider>
    );
}
