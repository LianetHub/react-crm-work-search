import { useLocation, useNavigate } from 'react-router-dom';
import { candidateUrl, parseCandidateLocation } from '@/app/candidate-location';
import { useCandidateCard } from '@/features/candidates';
import {
    useSubscriptions,
    useSubscriptionClock,
} from '@/features/subscriptions';
import { sourceAccess } from '@/entities/subscription';

function accessLabel(
    access: ReturnType<typeof sourceAccess>,
): string | undefined {
    switch (access) {
        case 'active':
            return 'Доступно по подписке';
        case 'history':
            return 'Историческая база';
        default:
            return undefined;
    }
}

export function useCandidatePage(id: number) {
    const model = useCandidateCard(id);
    const { search, state } = useLocation();
    const navigate = useNavigate();
    const subscriptions = useSubscriptions();
    const now = useSubscriptionClock();

    const candidate = model.candidate;
    const subscription =
        subscriptions.data?.kind === 'ok'
            ? subscriptions.data.data.find(
                  (item) => item.source === candidate?.source,
              )
            : undefined;
    const city = candidate?.city ?? '';

    function back() {
        if (state?.fromDuplicate) {
            navigate(-1);
            return;
        }
        navigate(
            candidateUrl({ ...parseCandidateLocation(search), selected: id }),
        );
    }

    return {
        model,
        candidate,
        city,
        back,
        accessLabel: accessLabel(sourceAccess(subscription, now)),
    };
}
