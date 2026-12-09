import { resumeStatusEntries } from '@/entities/candidate';
import type { Status } from '@/shared/api/contracts';

export function candidateStatusFilters(
    counts: Partial<Record<Status, number>> | undefined,
    loading: boolean,
) {
    return resumeStatusEntries().filter(({ code }) => {
        if (counts === undefined) {
            return loading;
        }

        return (counts[code] ?? 0) > 0;
    });
}
