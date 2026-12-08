import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import { candidateUrl, parseCandidateLocation } from '@/app/candidate-location';
import {
  CandidateCard,
  CandidateCardState,
  CandidateCardFeedback,
  CandidateClearDialog,
} from '@/widgets/candidate-card';
import { useCandidateCard } from '@/features/candidates';
import {
  useSubscriptions,
  useSubscriptionClock,
} from '@/features/subscriptions';
import { sourceAccess } from '@/entities/subscription';

export function CandidatePage({ id }: { id: number }) {
  const model = useCandidateCard(id);
  const { search } = useLocation();
  const navigate = useNavigate();
  const { profile } = useServiceSession();

  const cities = useQuery({
    queryKey: ['candidates', profile?.id, 'cities'],
    queryFn: () => runtime.services.candidates.cityOptions(),
  });

  const subscriptions = useSubscriptions();
  const now = useSubscriptionClock();

  const back = () =>
    navigate(candidateUrl({ ...parseCandidateLocation(search), selected: id }));

  if (model.loading || !model.candidate) {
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

  const candidate = model.candidate;

  const subscription =
    subscriptions.data?.kind === 'ok'
      ? subscriptions.data.data.find((item) => item.source === candidate.source)
      : undefined;

  const access = sourceAccess(subscription, now);

  function getAccessLabel(): string | undefined {
    switch (access) {
      case 'active':
        return 'Доступно по подписке';
      case 'history':
        return 'Историческая база';
      default:
        return undefined;
    }
  }

  const accessLabel = getAccessLabel();

  return (
    <>
      <CandidateCard
        candidate={candidate}
        city={
          (cities.data?.kind === 'ok' ? cities.data.data : []).find(
            (item) => item.residenceCity === candidate.city,
          )?.label ??
          candidate.city ??
          ''
        }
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
