import type { QueryClient } from '@tanstack/react-query';
import type { Candidate, Page, Result } from '@/shared/api/contracts';

const LIST_SEGMENTS = new Set([
    'list',
    'carousel',
    'carousel-neighbour',
    'base',
]);

export function findCachedCandidate(
    cache: QueryClient,
    owner: string | undefined,
    id: number,
): Candidate | undefined {
    const entries = cache.getQueriesData<Result<Page<Candidate>>>({
        queryKey: ['candidates', owner],
    });

    for (const [key, value] of entries) {
        if (!Array.isArray(key) || !LIST_SEGMENTS.has(String(key[2]))) {
            continue;
        }
        if (value?.kind !== 'ok') {
            continue;
        }
        const found = value.data.items.find((item) => item.id === id);
        if (found) {
            return found;
        }
    }

    return undefined;
}
