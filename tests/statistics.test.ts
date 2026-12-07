import { describe, it, expect, vi } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import { FIXED_NOW, DEMO_CANDIDATE_COUNT } from '../src/shared/mocks/seed';
import { loadStatistics } from '../src/shared/api/statistics';
import {
  ok,
  type Result,
  type Statistics,
  type Candidate,
  type StatisticsQuery,
} from '../src/shared/api/contracts';
const data = <T>(r: Result<T>): T => {
  if (r.kind !== 'ok') throw Error(JSON.stringify(r));
  return r.data;
};
const query = {
  source: 'all' as const,
  startAt: '2026-12-04T00:00:00.000Z',
  endAt: '2026-12-04T09:00:00.001Z',
};
describe('D46 statistics service', () => {
  it('counts current pending including skipped, excludes trash, and counts decisions by time', async () => {
    const m = createMockServices(),
      s = m.services;
    await s.auth.login('admin', 'demo');
    expect(data(await s.statistics.read(query))).toMatchObject({
      manual: DEMO_CANDIDATE_COUNT,
      automatic: 0,
      pending: 2,
      total: DEMO_CANDIDATE_COUNT,
    });
    await s.moderation.skip(102, 0);
    expect(data(await s.statistics.read(query)).pending).toBe(2);
    await s.moderation.reject(101, 0);
    expect(data(await s.statistics.read(query)).pending).toBe(1);
    await s.moderation.approve(102, '+380000000000', 1);
    expect(data(await s.statistics.read(query))).toMatchObject({
      manual: DEMO_CANDIDATE_COUNT + 1,
      pending: 0,
      total: DEMO_CANDIDATE_COUNT + 1,
    });
    expect(
      data(await s.statistics.read({ ...query, endAt: FIXED_NOW })),
    ).toMatchObject({
      manual: 0,
      pending: 0,
      total: 0,
    });
  });
  it('counts every automatic repeat independently and keeps the original manual decision', async () => {
    const m = createMockServices(),
      s = m.services;
    await s.auth.login('admin', 'demo');
    const original = data(await s.moderation.detail(1));
    for (const id of [801, 802])
      m.receiveResume({
        ...original,
        id,
        createdAt: FIXED_NOW,
        acceptedAt: null,
      });
    expect(data(await s.statistics.read(query))).toMatchObject({
      manual: DEMO_CANDIDATE_COUNT,
      automatic: 2,
      total: DEMO_CANDIDATE_COUNT + 2,
    });
    expect(
      data(await s.statistics.read({ ...query, source: 'work' })),
    ).toMatchObject({
      manual: DEMO_CANDIDATE_COUNT / 2,
      automatic: 2,
      total: DEMO_CANDIDATE_COUNT / 2 + 2,
    });
  });
  it('uses instants, rejects backwards intervals and denies clients', async () => {
    const m = createMockServices(),
      s = m.services;
    await s.auth.login('admin', 'demo');
    const row = data(await s.moderation.detail(101));
    m.receiveResume({
      ...row,
      id: 900,
      externalId: 'unique',
      createdAt: '2026-12-04T11:00:00+02:00',
    } as Candidate);
    expect(
      data(await s.statistics.read({ ...query, startAt: FIXED_NOW })).pending,
    ).toBe(1);
    expect(
      data(
        await s.statistics.read({
          ...query,
          startAt: FIXED_NOW,
          endAt: FIXED_NOW,
        }),
      ).total,
    ).toBe(0);
    expect(
      (
        await s.statistics.read({
          ...query,
          startAt: query.endAt,
          endAt: query.startAt,
        })
      ).kind,
    ).toBe('error');
    await s.auth.login('client', 'demo');
    expect(await s.statistics.read(query)).toMatchObject({
      kind: 'error',
      status: 403,
    });
  });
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
        : ({ kind: 'error', code: 'network', message: 'Нет сети' } as const);
    expect((await loadStatistics(partial, query)).kind).toBe('error');
    const wrong = async (q: StatisticsQuery) =>
      ok<Statistics>({ ...q, manual: 2, automatic: 0, pending: 0, total: 2 });
    expect(await loadStatistics(wrong, query)).toMatchObject({
      kind: 'error',
      code: 'contract',
    });
  });
});
