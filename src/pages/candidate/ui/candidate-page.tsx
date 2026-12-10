import {
    CandidateCard,
    CandidateCardState,
    CandidateCardFeedback,
    CandidateClearDialog,
} from '@/widgets/candidate-card';
import { useCandidatePage } from '../model/use-candidate-page';

export function CandidatePage({ id }: { id: number }) {
    const { model, candidate, city, back, accessLabel } = useCandidatePage(id);

    if (model.loading || !candidate) {
        return (
            <CandidateCardState
                loading={model.loading}
                title={model.issue}
                name={`Кандидат ${id}`}
                onBack={back}
                onRetry={model.retry}
            />
        );
    }

    return (
        <>
            <CandidateCard
                candidate={candidate}
                city={city}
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
                onBack={back}
                accessLabel={accessLabel}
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
            <CandidateClearDialog model={model} />
        </>
    );
}
