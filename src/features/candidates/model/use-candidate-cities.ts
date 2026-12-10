import { useQuery } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import type { CandidateQuery } from '@/shared/api/contracts';
export function useCandidateCities(
    owner: string | undefined,
    accessKey: string,
    query: CandidateQuery,
) {
    const filters = {
        sources: query.sources,
        statuses: query.statuses,
        startAt: query.startAt,
        endAt: query.endAt,
        hasNote: query.hasNote,
    };
    const result = useQuery({
        queryKey: ['candidate-cities', owner, accessKey, filters],
        queryFn: () =>
            runtime.services.candidates.cities({
                ...filters,
                page: 1,
                pageSize: 100,
            }),
        enabled: Boolean(owner),
        staleTime: 60_000,
    });
    return result.data?.kind === 'ok' ? result.data.data : [];
}
