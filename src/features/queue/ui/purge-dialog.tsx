import { Text } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import { Dialog } from '@/shared/ui/dialog';
import { useNarrowViewport } from '@/shared/lib/hooks';
import type { Source } from '@/shared/api/contracts';
import { sourceLabel } from '../model/queue-location';
import { queuePanelStyles as styles } from '@/widgets/queue-panel/styles';
import { usePurgeController } from '../model/use-purge-controller';
import type { PurgeDialogProps } from '../model/purge-types';

export type { PurgeState, PurgeDialogProps } from '../model/purge-types';

export function PurgeDialog({
    state,
    preview,
    sources,
    onClose,
    onConfirm,
    message,
}: PurgeDialogProps) {
    const narrow = useNarrowViewport();
    const busy = state === 'preview' || state === 'purging';

    function getPurgeMessage() {
        switch (state) {
            case 'conflict':
                return 'Состав изменился. Проверьте новый объём и подтвердите ещё раз.';
            case 'purge-error':
                return 'Не удалось очистить выгрузку. Проверьте объём перед повтором.';
            case 'purging':
                return 'Очищаем выгрузку. Дождитесь завершения операции.';
            case 'preview':
                return 'Рассчитываем точный объём очистки…';
            case 'unavailable':
                return 'Очистка пока не подключена к серверу.';
            default:
                return 'Проверьте объём перед подтверждением.';
        }
    }

    const text = message || getPurgeMessage();

    function getConfirmLabel():
        | 'Очищаем…'
        | 'Проверить и повторить'
        | 'Повторить'
        | 'Очистить выгрузку' {
        switch (state) {
            case 'purging':
                return 'Очищаем…';
            case 'purge-error':
                if (narrow) {
                    return 'Проверить и повторить';
                }
                return 'Повторить';
            default:
                return 'Очистить выгрузку';
        }
    }

    function getJournalText() {
        if (narrow) {
            return 'Одобренные резюме и клиентские данные сохранятся. Действие запишется в журнал.';
        }
        if (state === 'conflict') {
            return text;
        }

        return 'Действие будет записано в историю с вашим именем и временем выполнения.';
    }

    return (
        <>
            <Dialog
                backdrop
                panelClassName={styles.purgePanel}
                icon="trash"
                title="Очистить текущую выгрузку?"
                text={
                    narrow
                        ? 'Все неодобренные резюме за всё время, включая пропущенные.'
                        : 'Все неодобренные резюме за всё время, включая пропущенные. Одобренные резюме и клиентские данные сохранятся.'
                }
                cancelLabel="Отмена"
                onClose={onClose}
                confirmVariant="danger"
                confirmPending={state === 'purging'}
                confirmLabel={getConfirmLabel()}
                onConfirm={onConfirm}
                actionsDisabled={busy}
                confirmDisabled={
                    state === 'unavailable' ||
                    (!preview?.count && state !== 'purge-error')
                }
            >
                <div className={`crm-element crm-layout ${styles.purgeBody}`}>
                    <div className={`crm-element crm-layout ${styles.volume}`}>
                        <div className="crm-element crm-layout">
                            <Text
                                as="small"
                                className="crm-element crm-metadata"
                            >
                                Источник
                            </Text>
                            <Text as="p" className="crm-element crm-text">
                                {sources.map(sourceLabel).join(' и ')}
                            </Text>
                        </div>
                        {preview && (
                            <div className="crm-element crm-layout">
                                <Text
                                    as="small"
                                    className="crm-element crm-metadata"
                                >
                                    Записей
                                </Text>
                                <Text
                                    as="strong"
                                    className="crm-element crm-emphasis"
                                >
                                    {preview.count}
                                    {narrow && ' резюме'}
                                </Text>
                            </div>
                        )}
                    </div>
                    <Text
                        as="p"
                        className={`crm-element crm-text ${styles.journal}`}
                    >
                        {getJournalText()}
                    </Text>
                    {(['preview', 'unavailable'].includes(state) ||
                        (narrow && state === 'conflict')) && (
                        <Text
                            as="p"
                            className={`crm-element crm-text ${styles.message}`}
                            role={
                                state === 'purge-error' ||
                                state === 'unavailable'
                                    ? 'alert'
                                    : 'status'
                            }
                        >
                            {text}
                        </Text>
                    )}
                </div>
            </Dialog>
            {state === 'purge-error' && (
                <ToastNotice
                    title="Не удалось очистить выгрузку"
                    text={text}
                    tone="danger"
                />
            )}
        </>
    );
}

export function PurgeController({
    sources,
    onClose,
    onDone,
}: {
    sources: readonly Source[];
    onClose: () => void;
    onDone: () => void;
}) {
    const { state, preview, message, locked, confirm } = usePurgeController({
        sources,
        onClose,
        onDone,
    });

    return (
        <PurgeDialog
            state={state}
            preview={preview}
            sources={sources}
            message={message}
            onClose={() => {
                if (!locked.current) {
                    onClose();
                }
            }}
            onConfirm={() => void confirm()}
        />
    );
}
