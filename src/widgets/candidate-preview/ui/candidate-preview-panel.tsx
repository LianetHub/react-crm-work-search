import { candidateCityLabel } from '@/features/candidates';
import { Skeleton } from '@/shared/ui/skeleton';
import { ResultState } from '@/shared/ui/result-state';
import { CandidatePreview } from './candidate-preview';
import { CandidateCardFeedback } from '@/widgets/candidate-card';
import type { CandidateCardModel } from '@/features/candidates';
import type { CityOption } from '@/shared/api/contracts';

export function CandidatePreviewPanel({
    model,
    cities,
    onFull,
}: {
    model: CandidateCardModel;
    cities: CityOption[];
    onFull: () => void;
}) {
    if (model.loading) {
        return <Skeleton variant="preview" />;
    }
    if (!model.candidate) {
        return (
            <ResultState
                compact
                title={model.issue}
                actionLabel="Повторить загрузку"
                onAction={model.retry}
            />
        );
    }
    const candidate = model.candidate;

    return (
        <CandidatePreview
            candidate={candidate}
            city={candidateCityLabel(
                candidate.city,
                cities.find((c) => c.id === candidate.searchCityId)?.label,
            )}
            status={model.status}
            statusPending={model.statusPending}
            note={model.value}
            noteDisabled={!model.noteReady}
            saveDisabled={model.saveDisabled}
            saving={model.saving}
            onStatus={model.onStatus}
            onNote={model.onNote}
            onSave={model.onSave}
            onCopy={() => void model.copy()}
            onContact={model.contact}
            onFull={onFull}
            reminderVisible={model.reminderVisible}
            reminderOpen={model.reminderOpen}
            reminderPending={model.reminderPending}
            reminderScheduledLabel={model.reminderScheduledLabel}
            reminderError={model.reminderError}
            onRetryReminder={model.retryReminder}
            onOpenReminder={model.openReminder}
            onCloseReminder={model.closeReminder}
            onScheduleReminder={model.scheduleCallbackReminder}
            feedback={
                model.hasFeedback ? (
                    <CandidateCardFeedback model={model} />
                ) : undefined
            }
        />
    );
}
