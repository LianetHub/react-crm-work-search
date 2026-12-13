import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useServiceSession } from '@/app/hooks';
import { runtime } from '@/app/runtime';
import type { Candidate } from '@/shared/api/contracts';

export function phoneMatches(candidate: Candidate) {
    const links = candidate.duplicates;
    if (!links) {
        return [];
    }
    return [
        ...new Map(
            [...links.samePhone, ...links.otherPhone]
                .filter((row) => row.id !== candidate.id)
                .map((row) => [row.id, row]),
        ).values(),
    ];
}

function statusLoader() {
    let running = 0;
    const queue: Array<() => void> = [];
    return async (id: number, signal: AbortSignal) => {
        if (running >= 4) {
            await new Promise<void>((resolve) => queue.push(resolve));
        }
        running++;
        try {
            signal.throwIfAborted();
            return await runtime.services.candidates.status(id);
        } finally {
            running--;
            queue.shift()?.();
        }
    };
}
export function useDuplicates(candidate: Candidate) {
    const { profile } = useServiceSession();
    const rows = phoneMatches(candidate);
    const load = useMemo(() => statusLoader(), []);
    const statuses = useQueries({
        queries: rows.map((row) => ({
            queryKey: ['candidates', profile?.id, 'status', row.id],
            queryFn: ({ signal }: { signal: AbortSignal }) =>
                load(row.id, signal),
            staleTime: 30000,
            enabled: profile?.role === 'client',
        })),
    });
    return rows.map((row, index) => ({ ...row, status: statuses[index] }));
}
