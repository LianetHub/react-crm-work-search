import { Text } from '@/shared/ui/typography';
import { TrashIcon } from '@phosphor-icons/react';
import { Dialog } from '@/shared/ui/dialog';
import { Button } from '@/shared/ui/button';
import type { CandidateCardModel } from '@/features/candidates';

export function CandidateCardFeedback({
    model,
}: {
    model: CandidateCardModel;
}) {
    return (
        <>
            {model.noteIssue && (
                <Text as="p" className="crm-element crm-text" role="alert">
                    {model.noteIssue}
                    <Button variant="secondary" onClick={model.retryNote}>
                        Повторить загрузку заметки
                    </Button>
                </Text>
            )}
            {model.statusIssue && (
                <Text as="p" className="crm-element crm-text" role="alert">
                    {model.statusIssue}
                    <Button variant="secondary" onClick={model.retryStatus}>
                        Повторить загрузку статуса
                    </Button>
                </Text>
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
                confirmIcon={
                    <TrashIcon className="crm-element crm-icon" size={20} />
                }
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
