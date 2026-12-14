import { it, expect, vi } from 'vitest';
import { loadStatistics } from '../src/shared/api/statistics';
import {
    ok,
    type Statistics,
    type StatisticsQuery,
} from '../src/shared/api/contracts';
const query: StatisticsQuery = {
    source: 'all',
    startAt: '2026-12-01T00:00:00Z',
    endAt: '2026-12-08T00:00:00Z',
};

it('does not present a partial source or inconsistent total as complete statistics', async () => {
    const metrics = {
        newCount: 3,
        duplicateCount: 1,
        manual: 4,
        automatic: 0,
        pending: 0,
        total: 4,
    };
    const empty = {
        newCount: 0,
        duplicateCount: 0,
        manual: 0,
        automatic: 0,
        pending: 0,
        total: 0,
    };
    const stats: Statistics = {
        ...query,
        ...metrics,
        sources: [
            {
                source: 'work',
                ...metrics,
                cities: [{ id: 1, name: 'Київ', ...empty }],
            },
            { source: 'robotaua', ...empty, cities: [] },
        ],
    };
    const read = vi.fn(async () => ok(stats));
    expect(await loadStatistics(read, query)).toMatchObject({
        kind: 'ok',
        data: { rows: stats.sources },
    });
    expect(read).toHaveBeenCalledTimes(1);
    for (const invalid of [
        { ...stats, total: 2 },
        { ...stats, newCount: 5 },
        { ...stats, sources: stats.sources.slice(0, 1) },
    ]) {
        expect(
            await loadStatistics(async () => ok(invalid), query),
        ).toMatchObject({ kind: 'error', code: 'contract' });
    }
});
