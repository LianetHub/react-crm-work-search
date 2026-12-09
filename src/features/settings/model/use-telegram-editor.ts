import { AUDIT_EVENT_LABELS } from '@/shared/api/activity';
import { useState } from 'react';
import { runtime } from '@/app/runtime';
import { useNavigationGuard } from '@/app/hooks';
import {
    telegramDestination,
    type DirectionInput,
    type TelegramSettings,
} from '@/shared/api/settings';
import { useSettingsAction, useSettingsGuard } from '../model/use-settings';

export function useTelegramEditor({
    initial,
    unavailable = false,
    reload,
}: {
    initial: TelegramSettings;
    unavailable?: boolean;
    reload: () => Promise<TelegramSettings | undefined>;
}) {
    const data = initial;

    const action = useSettingsAction('telegram');

    const guard = useNavigationGuard();

    const [editor, setEditor] = useState<{
        value: DirectionInput;
        original: DirectionInput;
        revision: number;
    }>();

    const [tokenOpen, setTokenOpen] = useState(false);

    const [token, setToken] = useState('');

    const [tokenRevision, setTokenRevision] = useState(data.revision);

    const [otherEvents, setOtherEvents] = useState(false);

    const [confirmation, setConfirmation] = useState<{
        title: string;
        text: string;
        run: () => void;
    }>();

    const dirty = Boolean(
        token ||
        (editor &&
            JSON.stringify(editor.value) !== JSON.stringify(editor.original)),
    );

    const discard = () => {
        setEditor(undefined);
        setToken('');
        setTokenOpen(false);
    };

    const value = editor?.value;

    const valid =
        value &&
        value.name.trim() &&
        value.destination.trim() &&
        (!value.enabled ||
            (telegramDestination(value.destination) &&
                value.events.length &&
                (unavailable || data.bot)));

    async function save() {
        if (tokenOpen) {
            if (!token.trim()) {
                return false;
            }
            const submitted = token;
            setToken('');

            return action.run(
                () =>
                    runtime.services.settings.connectBot(
                        submitted,
                        tokenRevision,
                    ),
                'Бот подключён',
                () => setTokenOpen(false),
            );
        }
        if (!editor || !valid) {
            return false;
        }

        return action.run(
            () =>
                runtime.services.settings.saveDirection(
                    editor.value,
                    editor.revision,
                ),
            'Направление сохранено',
            () => setEditor(undefined),
        );
    }

    const cancellation = Boolean(
        editor?.original.id &&
        (editor.original.destination !== value?.destination ||
            (editor.original.enabled && !value?.enabled)),
    );

    useSettingsGuard(
        dirty,
        action.busy,
        save,
        discard,
        cancellation || (tokenOpen && Boolean(data.bot)),
    );

    const closeEditor = () => guard.request(discard);

    const edit = (value: DirectionInput) => {
        setEditor({
            value,
            original: structuredClone(value),
            revision: data.revision,
        });
        setOtherEvents(
            Boolean(value.events.some((event) => !event.startsWith('resume.'))),
        );
        action.clearFailure();
    };

    const change = (patch: Partial<DirectionInput>) =>
        setEditor((current) =>
            current
                ? { ...current, value: { ...current.value, ...patch } }
                : current,
        );

    const cancelText =
        'Ожидающие отправки и повторы будут отменены. Уже начатый запрос может завершиться. Журнал CRM сохранится.';

    const conflictReload = () =>
        setConfirmation({
            title: 'Загрузить актуальные настройки?',
            text: 'Текущий черновик будет заменён сохранёнными данными.',
            run: () => {
                void reload().then((fresh) => {
                    if (!fresh) {
                        return;
                    }
                    if (editor?.value.id) {
                        const found = fresh.directions.find(
                            (d) => d.id === editor.value.id,
                        );
                        if (found) {
                            setEditor({
                                value: found,
                                original: structuredClone(found),
                                revision: fresh.revision,
                            });
                        } else {
                            discard();
                        }
                    } else if (editor) {
                        setEditor({
                            value: editor.original,
                            original: editor.original,
                            revision: fresh.revision,
                        });
                    } else {
                        discard();
                    }
                    action.clearFailure();
                });
            },
        });

    function getBotTitle(): string {
        if (unavailable) {
            return 'Подключение бота';
        }
        if (data.bot) {
            return 'Бот подключён';
        }

        return 'Бот не подключён';
    }

    const connectBot = () => {
        if (data.bot) {
            setConfirmation({
                title: 'Заменить токен бота?',
                text: cancelText,
                run: () => void save(),
            });
        } else {
            void save();
        }
    };

    const checkDestination = (destination: string) =>
        void action.run(
            () => runtime.services.settings.checkDirection(destination),
            'Адрес и права проверены',
        );

    const selectAllEvents = () => {
        change({
            events: Object.keys(AUDIT_EVENT_LABELS),
        });
        setOtherEvents(true);
    };

    const clearEvents = () => change({ events: [] });

    const toggleOtherEvents = () => setOtherEvents(!otherEvents);

    const saveDirection = () => {
        if (cancellation) {
            setConfirmation({
                title: 'Изменить направление?',
                text: cancelText,
                run: () => void save(),
            });
        } else {
            void save();
        }
    };

    const openToken = () => {
        setTokenOpen(true);
        setTokenRevision(data.revision);
        action.clearFailure();
    };

    const disconnectBot = () =>
        setConfirmation({
            title: 'Отключить бота?',
            text: cancelText,
            run: () =>
                void action.run(
                    () =>
                        runtime.services.settings.disconnectBot(data.revision),
                    'Бот отключён',
                ),
        });

    const addDirection = () =>
        edit({
            name: '',
            destination: '',
            enabled: false,
            events: [],
        });

    const toggleDirection = (
        direction: TelegramSettings['directions'][number],
    ) => {
        const toggle = () =>
            void action.run(
                () =>
                    runtime.services.settings.saveDirection(
                        {
                            ...direction,
                            enabled: !direction.enabled,
                        },
                        data.revision,
                    ),
                direction.enabled
                    ? 'Направление отключено'
                    : 'Направление включено',
            );
        if (direction.enabled) {
            setConfirmation({
                title: 'Отключить направление?',
                text: cancelText,
                run: toggle,
            });
        } else {
            toggle();
        }
    };

    const editDirection = (direction: TelegramSettings['directions'][number]) =>
        edit(direction);

    const testDirection = (direction: TelegramSettings['directions'][number]) =>
        void action.run(
            () => runtime.services.settings.testDirection(direction.id),
            'Тестовое сообщение отправлено',
        );

    const removeDirection = (
        direction: TelegramSettings['directions'][number],
    ) =>
        setConfirmation({
            title: 'Удалить направление?',
            text: cancelText,
            run: () =>
                void action.run(
                    () =>
                        runtime.services.settings.removeDirection(
                            direction.id,
                            data.revision,
                        ),
                    'Направление удалено',
                ),
        });

    const confirmAction = () => {
        if (!confirmation) {
            return;
        }
        const execute = confirmation.run;
        setConfirmation(undefined);
        execute();
    };

    return {
        unavailable,
        connectBot,
        checkDestination,
        selectAllEvents,
        clearEvents,
        toggleOtherEvents,
        saveDirection,
        openToken,
        disconnectBot,
        addDirection,
        toggleDirection,
        editDirection,
        testDirection,
        removeDirection,
        confirmAction,
        data,
        action,
        editor,
        tokenOpen,
        token,
        setToken,
        otherEvents,
        confirmation,
        setConfirmation,
        value,
        valid,
        closeEditor,
        change,
        conflictReload,
        getBotTitle,
    };
}
