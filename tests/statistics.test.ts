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
    const read = vi.fn(async (q: StatisticsQuery) =>
        ok<Statistics>({
            ...q,
            manual: q.source === 'all' ? 4 : 2,
            automatic: 0,
            pending: 0,
            total: q.source === 'all' ? 4 : 2,
        }),
    );
    expect((await loadStatistics(read, query)).kind).toBe('ok');
    expect(read).toHaveBeenCalledTimes(3);
    const partial = async (q: StatisticsQuery) =>
        q.source === 'all'
            ? read(q)
            : ({
                  kind: 'error',
                  code: 'network',
                  message: 'Нет сети',
              } as const);
    expect((await loadStatistics(partial, query)).kind).toBe('error');
    const wrong = async (q: StatisticsQuery) =>
        ok<Statistics>({ ...q, manual: 2, automatic: 0, pending: 0, total: 2 });
    expect(await loadStatistics(wrong, query)).toMatchObject({
        kind: 'error',
        code: 'contract',
    });
});
