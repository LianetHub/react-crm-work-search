import type { QueryClient } from '@tanstack/react-query';
import type { Candidate } from '@/shared/api/contracts';
import { ok } from '@/shared/api/contracts';

export function seedCandidateDetail(
    cache: QueryClient,
    owner: string | undefined,
    candidate: Candidate,
) {
    const key = ['candidates', owner, 'detail', candidate.id];
    // Cancel an in-flight A06 detail fetch so it cannot overwrite list hydration.
    void cache.cancelQueries({ queryKey: key });
    cache.setQueryData(key, ok(candidate));
}

export function seedCandidateDetails(
    cache: QueryClient,
    owner: string | undefined,
    candidates: readonly Candidate[],
) {
    for (const candidate of candidates) {
        seedCandidateDetail(cache, owner, candidate);
    }
}
