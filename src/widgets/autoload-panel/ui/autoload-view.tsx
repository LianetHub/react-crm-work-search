import { Text, Title } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import { PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { Dialog } from '@/shared/ui/dialog';
import styles from './autoload.module.scss';
import { AUTOLOAD_NOTICES } from '../model';
import type { AutoloadState } from '../model';
import { CityCreateDialog } from './city-create-dialog';
import type { AutoloadViewProps } from '../model/view-props';
import { useAutoloadView } from '../model/use-autoload-view';
import { AutoloadContent } from './autoload-content';

export type { AutoloadViewProps } from '../model/view-props';

export type { AutoloadState };

export function AutoloadView(p: AutoloadViewProps) {
    const model = useAutoloadView(p);
    const { busy } = model;

    const search = (
        <div className={`crm-element crm-layout ${styles.searchRow}`}>
            <TextField
                id="city-search"
                label="Город"
                value={p.query}
                onChange={p.onQuery}
                placeholder="Введите название города"
                disabled={busy}
                autoComplete="off"
                clearable={Boolean(p.query)}
            />
            {p.state === 'search-empty' && (
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles.searchEmpty}`}
                    role="status"
                >
                    Город не найден
                </Text>
            )}
            <Button
                variant="secondary"
                icon={<PlusIcon className="crm-element crm-icon" size={20} />}
                disabled={busy}
                onClick={p.onOpenAdd}
            >
                Добавить город
            </Button>
        </div>
    );

    return (
        <section
            className={`crm-element crm-section ${styles.page} ${p.dirty ? styles.pageWithActions : ''}`}
            data-autoload
            data-state={p.state}
        >
            <div className={`crm-element crm-header ${styles.heading}`}>
                {p.embedded ? (
                    <Title as="h2" className="crm-element crm-subheading">
                        Автовыгрузка
                    </Title>
                ) : (
                    <Title as="h1" className="crm-element crm-title">
                        Автовыгрузка
                    </Title>
                )}
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles.desktopIntro}`}
                >
                    Возрастные ограничения и города для автоматического
                    пополнения базы
                </Text>
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles.mobileIntro}`}
                >
                    Возраст и города для новых поступлений
                </Text>
            </div>
            {<AutoloadContent p={p} model={model} search={search} />}
            {p.addOpen && (
                <CityCreateDialog
                    busy={p.state === 'adding'}
                    error={
                        ['adderror', 'duplicate'].includes(p.state)
                            ? (p.message ?? AUTOLOAD_NOTICES[p.state])
                            : undefined
                    }
                    onSubmit={p.onSubmitAdd}
                    onClose={p.onCloseAdd}
                />
            )}
            {p.removeCity && (
                <Dialog
                    backdrop
                    panelClassName={styles.dialog}
                    title="Удалить город из автовыгрузки?"
                    text={
                        p.removeCity.name +
                        ' исчезнет из настроек обеих площадок. Резюме и подписки сохранятся.'
                    }
                    confirmLabel={
                        p.state === 'deleteerror'
                            ? 'Повторить удаление'
                            : 'Удалить город'
                    }
                    confirmPending={p.state === 'deleting'}
                    confirmVariant="dangerSoft"
                    confirmIcon={
                        <TrashIcon className="crm-element crm-icon" size={20} />
                    }
                    cancelLabel="Оставить город"
                    actionsDisabled={p.state === 'deleting'}
                    onConfirm={p.onConfirmRemove}
                    onClose={p.onCancelRemove}
                >
                    <Text as="p" className="crm-element crm-text">
                        Если это временно, выключите источники вместо удаления.
                    </Text>
                    {p.state === 'deleteerror' && (
                        <ToastNotice
                            title={
                                p.message ||
                                'Не удалось удалить город. Попробуйте позже.'
                            }
                            tone="danger"
                        />
                    )}
                </Dialog>
            )}
        </section>
    );
}
