import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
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
    const { search } = useLocation();
    const navigate = useNavigate();
    const { profile } = useServiceSession();

    const cities = useQuery({
        queryKey: ['candidates', profile?.id, 'cities'],
        queryFn: () => runtime.services.candidates.cityOptions(),
    });
    const subscriptions = useSubscriptions();
    const now = useSubscriptionClock();

    const candidate = model.candidate;
    const subscription =
        subscriptions.data?.kind === 'ok'
            ? subscriptions.data.data.find(
                  (item) => item.source === candidate?.source,
              )
            : undefined;
    const cityOptions = cities.data?.kind === 'ok' ? cities.data.data : [];
    const city =
        cityOptions.find((item) => item.residenceCity === candidate?.city)
            ?.label ??
        candidate?.city ??
        '';

    function back() {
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
