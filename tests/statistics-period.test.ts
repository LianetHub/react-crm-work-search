import { describe, it, expect } from 'vitest';
import {
    statisticsPeriod,
    statisticsLocation,
    statisticsUrl,
    kyivDate,
    statisticsDateLabel,
} from '../src/shared/lib/statistics-period';
describe('D46 statistics periods', () => {
    it('includes both calendar boundaries and handles DST within a range', () => {
        expect(
            statisticsPeriod(
                { from: '2026-03-28', to: '2026-03-30' },
                '2026-12-08T13:00:00Z',
            ),
        ).toMatchObject({
            kind: 'ok',
            data: {
                startAt: '2026-03-27T22:00:00.000Z',
                endAt: '2026-03-30T21:00:00.000Z',
            },
        });
        expect(
            statisticsPeriod(
                { from: '2026-12-01', to: '2026-12-08' },
                '2026-12-08T13:00:00Z',
            ),
        ).toMatchObject({
            kind: 'ok',
            data: {
                startAt: '2026-11-30T22:00:00.000Z',
                endAt: '2026-12-08T13:00:00.000Z',
            },
        });
        expect(
            statisticsPeriod(
                { from: '2026-12-02', to: '2026-12-02' },
                '2026-12-08T13:00:00Z',
            ),
        ).toEqual(
            statisticsPeriod({ date: '2026-12-02' }, '2026-12-08T13:00:00Z'),
        );
    });
    it('rejects incomplete, reversed, impossible and future ranges', () => {
        for (const selection of [
            { from: '2026-12-01' },
            { to: '2026-12-02' },
            { from: '2026-12-02', to: '2026-12-01' },
            { from: '2026-02-29', to: '2026-12-01' },
            { from: '2026-12-01', to: '2026-12-09' },
        ]) {
            expect(
                statisticsPeriod(selection, '2026-12-08T13:00:00Z').kind,
            ).toBe('error');
        }
    });
    it('preserves range in the URL and formats the selected button', () => {
        const selection = statisticsLocation(
            '?source=robotaua&from=2026-12-01&to=2026-12-03&period=7&date=2026-12-02',
        );
        expect(selection).toEqual({
            source: 'robotaua',
            from: '2026-12-01',
            to: '2026-12-03',
        });
        expect(statisticsUrl(selection)).toBe(
            '/admin/statistics?source=robotaua&from=2026-12-01&to=2026-12-03',
        );
        expect(statisticsDateLabel(selection)).toBe('01.12.2026 — 03.12.2026');
        expect(
            statisticsDateLabel({ from: '2026-12-02', to: '2026-12-02' }),
        ).toBe('02.12.2026');
        expect(statisticsDateLabel({ period: 'today' })).toBeUndefined();
        expect(
            statisticsPeriod(
                statisticsLocation('?from=2026-12-01'),
                '2026-12-08T13:00:00Z',
            ).kind,
        ).toBe('error');
    });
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
                    (Date.parse(r.data.endAt) - Date.parse(r.data.startAt)) /
                        3600000,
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
