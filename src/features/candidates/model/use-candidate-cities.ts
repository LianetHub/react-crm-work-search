import { useQuery } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';

export function useCandidateCities() {
    const { profile } = useServiceSession();
    const result = useQuery({
        queryKey: ['candidate-cities', profile?.id],
        queryFn: () => runtime.services.cities.active(),
        enabled: Boolean(profile),
        staleTime: 60_000,
    });
    return {
        cities: result.data?.kind === 'ok' ? result.data.data : [],
        loading: result.isPending,
        failed: result.isError || (!!result.data && result.data.kind !== 'ok'),
        retry: () => void result.refetch(),
    };
}
