import type { QueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import type { Candidate } from '@/shared/api/contracts';
import { seedCandidateDetail } from './seed-candidate-detail';

/** Read-only warming: opening a card remains the only automatic status write. */
export async function prefetchCandidate(
    cache: QueryClient,
    owner: string | undefined,
    candidate: Candidate,
) {
    const scope = ['candidates', owner];
    seedCandidateDetail(cache, owner, candidate);
    // The reminder has its own loading state; it must not block opening the card.
    void cache.prefetchQuery({
        queryKey: [...scope, 'call', candidate.id],
        queryFn: () => runtime.services.notifications.call(candidate.id),
        staleTime: 30_000,
    });
    await Promise.all([
        cache.prefetchQuery({
            queryKey: [...scope, 'status', candidate.id],
            queryFn: () => runtime.services.candidates.status(candidate.id),
            staleTime: 30_000,
        }),
        cache.prefetchQuery({
            queryKey: [...scope, 'note', candidate.id],
            queryFn: () => runtime.services.candidates.note(candidate.id),
            staleTime: 30_000,
        }),
    ]);
}
