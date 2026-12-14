import { expect, it } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import { RESUME_STATUS_CODES } from '../src/shared/api/types';
import {
    candidateUrl,
    changeCandidateFilters,
    parseCandidateLocation,
} from '../src/app/candidate-location';

const page = (count: number) => ({
    count,
    results: [],
    current_page: 1,
    total_pages: Math.max(1, count),
    page_size: 1,
    items_on_page: 0,
});
const period = {
    startAt: '2026-12-07T22:00:00Z',
    endAt: '2026-12-08T09:00:00Z',
};
const statistics = {
    source: 'all',
    start_at: period.startAt,
    end_at: period.endAt,
    manually_approved: 4,
    automatically_approved: 3,
    pending_approval: 99,
    total_approved: 7,
    new_count: 106,
    duplicate_count: 0,
    sources: [],
};

it('gets each status count from the complete filtered list with bounded concurrency', async () => {
    const calls: URL[] = [];
    let active = 0;
    let peak = 0;
    const api = createApiServices(async (path) => {
        const url = new URL(path, 'https://example.test');
        calls.push(url);
        active++;
        peak = Math.max(peak, active);
        await new Promise((resolve) => setTimeout(resolve, 1));
        active--;
        return Response.json(
            page(url.searchParams.get('status') === 'callback' ? 12 : 0),
        );
    });
    const result = await api.candidates.statusCounts({
        page: 8,
        pageSize: 50,
        statuses: ['hired'],
        sources: ['work', 'robotaua'],
        cityIds: [12, 13],
        gender: 'male',
        ageFrom: 18,
        ageTo: 65,
        hasNote: false,
        ...period,
    });
    expect(result).toMatchObject({
        kind: 'ok',
        data: { callback: 12, hired: 0, new: 0 },
    });
    expect(calls).toHaveLength(25);
    expect(peak).toBeLessThanOrEqual(4);
    expect(calls.map((url) => url.searchParams.get('status'))).toEqual([
        ...RESUME_STATUS_CODES,
    ]);
    for (const url of calls) {
        expect(url.pathname).toBe('/api/v1/client/resumes/');
        expect(url.searchParams.getAll('source')).toEqual([
            'work_ua',
            'robota_ua',
        ]);
        expect(url.searchParams.getAll('city_id')).toEqual(['12', '13']);
        expect(url.searchParams.getAll('status')).toHaveLength(1);
        expect(Object.fromEntries(url.searchParams)).toMatchObject({
            city_id: '13',
            age_from: '18',
            age_to: '65',
            gender: 'male',
            page: '1',
            page_size: '1',
            has_note: 'false',
            start_at: period.startAt,
            end_at: period.endAt,
        });
    }
});

it('does not turn a failed status count into a zero', async () => {
    const api = createApiServices(async (path) =>
        path.includes('status=callback')
            ? Response.json({ detail: 'Failed' }, { status: 503 })
            : Response.json(page(8)),
    );
    expect(
        await api.candidates.statusCounts({ page: 1, pageSize: 1 }),
    ).toMatchObject({ kind: 'error', status: 503 });
});

it('uses the queue count and daily total including repeat bumps without inventing skips', async () => {
    const calls: URL[] = [];
    const api = createApiServices(async (path) => {
        const url = new URL(path, 'https://example.test');
        calls.push(url);
        return Response.json(
            url.pathname.endsWith('/statistics/') ? statistics : page(21),
        );
    });
    expect(await api.moderation.summary(period)).toEqual({
        kind: 'ok',
        data: { pending: 21, approvedToday: 7 },
    });
    expect(Object.fromEntries(calls[0].searchParams)).toEqual({
        accepted: 'false',
        filled: 'false',
        is_trash: 'false',
        page: '1',
        page_size: '1',
    });
    expect(Object.fromEntries(calls[1].searchParams)).toEqual({
        source: 'all',
        start_at: period.startAt,
        end_at: period.endAt,
    });
});

it('preserves independently available summary metrics on partial failure or unsupported source', async () => {
    for (const fail of ['list', 'statistics', 'both']) {
        const api = createApiServices(async (path) => {
            const isStatistics = path.includes('/statistics/');
            const failed =
                fail === 'both' || (fail === 'statistics') === isStatistics;
            return failed
                ? Response.json({ detail: 'Failed' }, { status: 503 })
                : Response.json(isStatistics ? statistics : page(21));
        });
        const result = await api.moderation.summary(period);
        if (fail === 'both') {
            expect(result.kind).toBe('error');
        } else {
            expect(result).toEqual({
                kind: 'ok',
                data: fail === 'list' ? { approvedToday: 7 } : { pending: 21 },
            });
        }
    }
    const api = createApiServices(async (path) => {
        expect(path).toContain('/statistics/');
        expect(path).toContain('source=work_ua');
        return Response.json({ ...statistics, source: 'work_ua' });
    });
    expect(await api.moderation.summary({ ...period, source: 'work' })).toEqual(
        {
            kind: 'ok',
            data: { approvedToday: 7 },
        },
    );
});

it('roundtrips city IDs, gender and age safely and clears the old page and selected card', () => {
    const state = parseCandidateLocation(
        '?page=7&selected=123&status=callback',
    );
    const changed = changeCandidateFilters(state, {
        cityIds: [12, 13],
        ageFrom: 0,
        ageTo: 61,
        gender: 'male',
    });
    expect(
        parseCandidateLocation(
            new URL(candidateUrl(changed), 'https://example.test').search,
        ),
    ).toEqual(changed);
    expect(changed).toMatchObject({
        page: 1,
        selected: undefined,
        statuses: ['callback'],
    });
});
