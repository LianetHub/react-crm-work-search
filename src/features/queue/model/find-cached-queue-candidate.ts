import type { QueryClient } from '@tanstack/react-query';
import type { Candidate, Page, Result } from '@/shared/api/contracts';

export interface CachedQueueHit {
    candidate: Candidate;
    items: Candidate[];
}

export function findCachedQueueCandidate(
    cache: QueryClient,
    owner: string | undefined,
    id: number,
): CachedQueueHit | undefined {
    const entries = cache.getQueriesData<Result<Page<Candidate>>>({
        queryKey: ['queue', owner],
    });

    for (const [, value] of entries) {
        if (value?.kind !== 'ok') {
            continue;
        }

        const items = value.data.items;
        const found = items.find((item) => item.id === id);

        if (found) {
            return { candidate: found, items };
        }
    }

    return undefined;
}
