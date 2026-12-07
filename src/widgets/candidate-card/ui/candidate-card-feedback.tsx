import { Trash } from '@phosphor-icons/react';
import { Dialog } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import type { CandidateCardModel } from '@/features/candidates';
import { ToastNotice } from '@/shared/ui/toasts';
export function CandidateToast({
  model,
  showSaving = true,
}: {
  model: CandidateCardModel;
  showSaving?: boolean;
}) {
  return showSaving && model.saving ? (
    <ToastNotice title="Сохраняем состояние кандидата" tone="warning" />
  ) : null;
}
export function CandidateCardFeedback({
  model,
}: {
  model: CandidateCardModel;
}) {
  return (
    <>
      {model.noteIssue && (
        <p className="crm-element crm-text" role="alert">
          {model.noteIssue}
          <Button variant="secondary" onClick={model.retryNote}>
            Повторить загрузку заметки
          </Button>
        </p>
      )}
      {model.statusIssue && (
        <p className="crm-element crm-text" role="alert">
          {model.statusIssue}
          <Button variant="secondary" onClick={model.retryStatus}>
            Повторить загрузку статуса
          </Button>
        </p>
      )}
    </>
  );
}
export function CandidateClearDialog({
  model,
  onCleared,
}: {
  model: CandidateCardModel;
  onCleared?: () => void;
}) {
  return (
    model.clear && (
      <Dialog
        backdrop
        mobileLayout="stacked"
        icon="warning"
        title="Очистить личную заметку?"
        text="Текст заметки будет удалён."
        cancelLabel="Отмена"
        confirmLabel="Очистить"
        confirmVariant="dangerSoft"
        confirmIcon={<Trash className="crm-element crm-icon" size={20} />}
        onClose={model.cancelClear}
        onConfirm={() =>
          void model
            .confirmClear()
            .then((saved) => {
              if (saved) {
                onCleared?.();
              }
            })
            .catch(() => {})
        }
      />
    )
  );
}
