import type { QueryClient } from '@tanstack/react-query';
import {
    ok,
    type Candidate,
    type ModerationReview,
} from '@/shared/api/contracts';

function nextIdInPage(items: readonly Candidate[], id: number): number | null {
    const index = items.findIndex((item) => item.id === id);

    if (index < 0 || index >= items.length - 1) {
        return null;
    }

    return items[index + 1]?.id ?? null;
}

export function buildQueueReview(
    candidate: Candidate,
    items: readonly Candidate[],
): ModerationReview {
    return {
        candidate,
        revision: 0,
        skipped: false,
        position: null,
        total: items.length,
        nextId: nextIdInPage(items, candidate.id),
        duplicate: { kind: 'unknown' },
        lastAction: null,
    };
}

export function seedQueueReview(
    cache: QueryClient,
    owner: string | undefined,
    id: number,
    source: string,
    status: string,
    review: ModerationReview,
) {
    const key = ['moderation', owner, id, source, status];
    void cache.cancelQueries({ queryKey: key });
    cache.setQueryData(key, ok(review));
}

export function seedQueueReviews(
    cache: QueryClient,
    owner: string | undefined,
    items: readonly Candidate[],
    source: string,
    status: string,
) {
    for (const candidate of items) {
        seedQueueReview(
            cache,
            owner,
            candidate.id,
            source,
            status,
            buildQueueReview(candidate, items),
        );
    }
}
