import { Text } from '@/shared/ui/typography';
import type { FC } from 'react';
import { ArrowClockwiseIcon, XIcon } from '@phosphor-icons/react';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { ToastNotice } from '@/shared/ui/toasts';
import { Dialog } from '@/shared/ui/dialog';
import type { RejectDialogProps } from '../model/types';
import styles from './moderation.module.scss';

export const RejectDialog: FC<RejectDialogProps> = ({
    state,
    name,
    job,
    source,
    onConfirm,
    onClose,
    error,
}) => {
    const busy = state === 'rejecting';
    const narrow = useNarrowViewport();

    const confirmLabel =
        state === 'rejecterror' ? 'Повторить' : 'Отклонить резюме';

    const confirmIcon =
        state === 'rejecterror' ? (
            <ArrowClockwiseIcon
                className="crm-element crm-icon"
                data-refresh-icon
                size={20}
            />
        ) : (
            <XIcon className="crm-element crm-icon" size={20} />
        );

    return (
        <>
            <Dialog
                backdrop
                panelClassName={styles.rejectPanel}
                icon="x"
                title="Отклонить резюме?"
                text={`${name}, ${job}, ${source}.\nРезюме будет отклонено и не попадёт в клиентскую базу.`}
                cancelLabel="Вернуться к резюме"
                onClose={onClose}
                onConfirm={onConfirm}
                confirmLabel={confirmLabel}
                confirmVariant="danger"
                confirmIcon={confirmIcon}
                confirmPending={busy}
                confirmPendingLabel={narrow ? 'Отклоняем резюме' : undefined}
                actionsDisabled={busy}
                disableBackdropClose={busy}
            >
                <div className={`crm-element crm-layout ${styles.rejectBody}`}>
                    <Text as="p">Решение сохранится в журнале действий.</Text>
                </div>
            </Dialog>
            {state === 'rejecterror' && (
                <ToastNotice
                    key={state}
                    title="Не удалось отклонить резюме"
                    text={error ?? 'Попробуйте ещё раз позже'}
                    tone="danger"
                    duration={5000}
                />
            )}
        </>
    );
};
