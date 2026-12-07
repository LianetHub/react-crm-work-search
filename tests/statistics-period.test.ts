import { describe, it, expect } from 'vitest';
import {
  statisticsPeriod,
  statisticsLocation,
  statisticsUrl,
  kyivDate,
} from '../src/shared/lib/statistics-period';
describe('D46 statistics periods', () => {
  it('separates local today from the last 24 hours', () => {
    const now = '2026-12-05T13:00:00.000Z';
    expect(kyivDate(now)).toBe('2026-12-05');
    expect(statisticsPeriod({ period: 'today' }, now)).toMatchObject({
      kind: 'ok',
      data: { startAt: '2026-12-04T22:00:00.000Z', endAt: now },
    });
    expect(statisticsPeriod({ period: '1' }, now)).toMatchObject({
      kind: 'ok',
      data: { startAt: '2026-12-04T13:00:00.000Z', endAt: now },
    });
  });
  it('uses 23 and 25 hour local dates at Kyiv DST transitions', () => {
    for (const [date, hours] of [
      ['2026-03-29', 23],
      ['2026-10-25', 25],
    ] as const) {
      const r = statisticsPeriod({ date }, '2026-12-05T13:00:00.000Z');
      expect(r.kind).toBe('ok');
      if (r.kind === 'ok')
        expect(
          (Date.parse(r.data.endAt) - Date.parse(r.data.startAt)) / 3600000,
        ).toBe(hours);
    }
  });
  it('caps current date at now and rejects impossible/future dates', () => {
    const now = '2026-12-05T13:00:00.000Z';
    expect(statisticsPeriod({ date: '2026-12-05' }, now)).toMatchObject({
      kind: 'ok',
      data: { endAt: now },
    });
    for (const date of ['2026-02-29', '2026-12-06', '2026-13-01', 'oops'])
      expect(statisticsPeriod({ date }, now).kind).toBe('error');
  });
  it('rolls today at local midnight and allows an empty exact-midnight interval', () => {
    expect(kyivDate('2026-12-04T22:00:00Z')).toBe('2026-12-05');
    expect(
      statisticsPeriod({ period: 'today' }, '2026-12-04T22:00:00.000Z'),
    ).toMatchObject({
      kind: 'ok',
      data: {
        startAt: '2026-12-04T22:00:00.000Z',
        endAt: '2026-12-04T22:00:00.000Z',
      },
    });
  });
  it('round-trips source and explicit date; date takes precedence over period', () => {
    const v = statisticsLocation('?source=work&period=7&date=2026-12-02');
    expect(v).toEqual({ source: 'work', date: '2026-12-02' });
    expect(statisticsUrl(v)).toBe(
      '/admin/statistics?source=work&date=2026-12-02',
    );
    expect(statisticsLocation('?period=2')).toEqual({
      source: 'all',
      period: '2',
    });
    expect(statisticsLocation('?period=bad&source=manual')).toEqual({
      source: 'all',
      period: 'today',
    });
  });
});
