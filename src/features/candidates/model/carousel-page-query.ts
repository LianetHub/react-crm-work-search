import { orderedCandidatePage } from './status-order';
import { runtime } from '@/app/runtime';
import type {
    Candidate,
    CandidateQuery,
    Page,
    Result,
} from '@/shared/api/contracts';

export function carouselPageQuery(
    owner: string | undefined,
    access: string,
    query: CandidateQuery,
) {
    return {
        queryKey: ['candidates', owner, 'carousel', query, access],
        staleTime: 30_000,
        queryFn: async (): Promise<Result<Page<Candidate>>> => {
            const result = await orderedCandidatePage(
                owner,
                query,
                runtime.services.candidates,
            );
            if (result.kind !== 'ok') {
                // Keep the last successful page in Query's cache on a failed refresh.
                // Navigation can then retry using the same surviving-neighbour snapshot.
                throw new Error(
                    result.kind === 'error' ? result.message : result.reason,
                );
            }
            return result;
        },
    };
}
