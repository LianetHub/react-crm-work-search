import type { QueryClient } from '@tanstack/react-query';
import type { Candidate } from '@/shared/api/contracts';
import { ok } from '@/shared/api/contracts';

export function seedCandidateDetail(
    cache: QueryClient,
    owner: string | undefined,
    candidate: Candidate,
) {
    const key = ['candidates', owner, 'detail', candidate.id];
    if (!cache.getQueryData(key)) {
        cache.setQueryData(key, ok(candidate), { updatedAt: 0 });
    }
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
