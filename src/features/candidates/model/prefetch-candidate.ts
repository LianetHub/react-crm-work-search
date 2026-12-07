import type { QueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';

/** Read-only warming: opening a card remains the only automatic status write. */
export async function prefetchCandidate(
  cache: QueryClient,
  owner: string | undefined,
  id: number,
) {
  const scope = ['candidates', owner];
  await Promise.all([
    cache.prefetchQuery({
      queryKey: [...scope, 'detail', id],
      queryFn: () => runtime.services.candidates.detail(id),
      staleTime: 30_000,
    }),
    cache.prefetchQuery({
      queryKey: [...scope, 'status', id],
      queryFn: () => runtime.services.candidates.status(id),
      staleTime: 30_000,
    }),
    cache.prefetchQuery({
      queryKey: [...scope, 'note', id],
      queryFn: () => runtime.services.candidates.note(id),
      staleTime: 30_000,
    }),
  ]);
}
