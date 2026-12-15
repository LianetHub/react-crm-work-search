import { resumeStatusEntries } from '@/entities/candidate';
import type { Status } from '@/shared/api/contracts';

export function candidateStatusFilters(
    counts: Partial<Record<Status, number>> | undefined,
    loading: boolean,
) {
    const entries = resumeStatusEntries();
    return (
        counts ? entries.some(({ code }) => (counts[code] ?? 0) > 0) : loading
    )
        ? entries
        : [];
}
