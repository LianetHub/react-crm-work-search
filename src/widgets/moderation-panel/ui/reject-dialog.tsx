import type { FC } from 'react';
import { ArrowClockwise, X } from '@phosphor-icons/react';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { ToastNotice } from '@/shared/ui/toasts';
import { Dialog } from '@/shared/ui/dialog';
import { CommentField } from '@/shared/ui/comment-field';
import type { RejectDialogProps } from '../model/types';
import styles from './moderation.module.scss';

export const RejectDialog: FC<RejectDialogProps> = ({
  state,
  name,
  job,
  source,
  comment,
  onComment,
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
      <ArrowClockwise
        className="crm-element crm-icon"
        data-refresh-icon
        size={20}
      />
    ) : (
      <X className="crm-element crm-icon" size={20} />
    );

  const toastTitle = busy ? 'Отклоняем резюме' : 'Решение не сохранено';
  const toastText = busy
    ? 'Дождитесь завершения операции'
    : (error ?? 'Попробуйте ещё раз или вернитесь к резюме');

  return (
    <>
      <Dialog
        backdrop
        panelClassName={styles.rejectPanel}
        icon="x"
        title="Отклонить резюме?"
        text={`${name}, ${job}, ${source}.\nПосле отклонения резюме не попадёт в клиентскую базу.`}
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
          <CommentField
            id="reject-comment"
            label="Комментарий к решению, необязательно"
            value={comment}
            onChange={onComment}
            disabled={busy}
            placeholder="Например, не подходит по условиям"
          />
          <p className="crm-element crm-text">
            Решение и комментарий будут записаны в историю действий.
          </p>
        </div>
      </Dialog>
      {state !== 'confirm' && (
        <ToastNotice
          key={state}
          title={toastTitle}
          text={toastText}
          tone={busy ? 'warning' : 'danger'}
        />
      )}
    </>
  );
};
