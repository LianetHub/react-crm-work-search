import { expect, test, vi } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import spec from '../scripts/contracts/openapi.json';
import { cityBreakdown } from '../src/widgets/statistics-panel/model/statistics-display';
import { RESUME_STATUS_CODES } from '../src/shared/api/types';

const resume = Object.values(
    spec.paths['/api/v1/admin/resumes/{id}/'].get.responses['200'].content[
        'application/json'
    ].examples,
)[0].value;
const group = (results: unknown[], current = 1, total = results.length) => ({
    current_page: current,
    total_pages: Math.ceil(total / 2),
    page_size: 2,
    items_on_page: results.length,
    count: total,
    next: null,
    previous: null,
    results,
});
const row = (id: number, source = 'work_ua') => ({
    ...resume,
    id,
    source,
    search_city_id: 12,
    accepted_at: null,
    is_trash: false,
});
const query = { page: 2, pageSize: 1, cityIds: [12], source: 'work' as const };

test('eight client folders match the status contract, including all zero-count destinations', () => {
    expect(RESUME_STATUS_CODES).toEqual([
        'new',
        'no_answer',
        'callback',
        'interview',
        'rejected',
        'blacklist',
        'wrong_number',
        'not_relevant',
    ]);
});

test('queue filters the entire selected city before pagination and never asks for debug filters', async () => {
    const pages: number[] = [];
    const api = createApiServices(async (path) => {
        const params = new URL(path, 'https://example.test').searchParams;
        expect(params.get('accepted')).toBe('false');
        expect(params.get('city_id')).toBe('12');
        expect(
            params.has('filled') ||
                params.has('is_trash') ||
                params.has('source'),
        ).toBe(false);
        const current = Number(params.get('page'));
        pages.push(current);
        return Response.json(
            group(
                current === 1
                    ? [row(5, 'robota_ua'), row(4)]
                    : [row(3), row(2, 'robota_ua')],
                current,
                4,
            ),
        );
    });
    expect(await api.moderation.list(query)).toMatchObject({
        kind: 'ok',
        data: { count: 2, totalPages: 2, items: [{ id: 3, source: 'work' }] },
    });
    expect(pages).toEqual([1, 2]);
});

test('duplicate pages and changed totals never look like an empty or complete queue', async () => {
    for (const second of [
        group([row(4)], 2, 3),
        group([row(3)], 2, 4),
        group([], 2, 3),
    ]) {
        const api = createApiServices(async (path) =>
            Response.json(
                new URL(path, 'https://example.test').searchParams.get(
                    'page',
                ) === '1'
                    ? group([row(5), row(4)], 1, 3)
                    : second,
            ),
        );
        expect(await api.moderation.list(query)).toMatchObject({
            kind: 'error',
            code: 'contract',
        });
    }
});

test('a missing city group is a contract error, not zero enabled cities', async () => {
    const api = createApiServices(async () =>
        Response.json({ robota_ua: group([]) }),
    );
    expect(await api.cities.pending('work')).toMatchObject({
        kind: 'error',
        code: 'contract',
    });
});

test('city report shows only the uncovered difference and preserves the source total', () => {
    const metrics = {
        manual: 41,
        automatic: 0,
        total: 41,
        newCount: 41,
        duplicateCount: 0,
        pending: 0,
    };
    const source = {
        ...metrics,
        source: 'work' as const,
        cities: [{ ...metrics, id: 1, name: 'Київ' }],
    };
    expect(cityBreakdown(source).rows.map((r) => r.key)).toEqual([
        '1',
        'total',
    ]);
    const result = cityBreakdown({ ...source, total: 1275, manual: 1275 });
    expect(result.rows.map((r) => r.metrics.total)).toEqual([41, 1234, 1275]);
    expect(result.coverage).toContain('41 из 1275');
    expect(cityBreakdown(source).coverage).toBeUndefined();
    expect(cityBreakdown({ ...source, cities: [] }).coverage).toContain(
        '0 из 41',
    );
    const conflict = cityBreakdown({ ...source, total: 0 });
    expect(conflict.conflict).toBe(true);
    expect(conflict.rows.map((r) => r.metrics.total)).toEqual([41, 0]);
});

test('stops after the requested source page and uses its city counter, not the mixed total', async () => {
    const pages: number[] = [];
    const api = createApiServices(async (path) => {
        const current = Number(
            new URL(path, 'https://example.test').searchParams.get('page'),
        );
        pages.push(current);
        return Response.json(
            group(
                [row(current * 2, 'robota_ua'), row(current * 2 + 1)],
                current,
                10000,
            ),
        );
    });
    expect(
        await api.moderation.list({ ...query, pendingCount: 5000 }),
    ).toMatchObject({
        kind: 'ok',
        data: { items: [{ id: 5 }], count: 5000, totalPages: 5000 },
    });
    expect(pages).toEqual([1, 2]);
});

test('a stale city count cannot truncate a queue or create phantom pages when disproved', async () => {
    for (const pendingCount of [1, 100]) {
        const api = createApiServices(async (path) => {
            const current = Number(
                new URL(path, 'https://example.test').searchParams.get('page'),
            );
            return Response.json(
                group(
                    current === 1
                        ? [row(6), row(5)]
                        : [row(4), row(3, 'robota_ua')],
                    current,
                    4,
                ),
            );
        });
        expect(
            await api.moderation.list({ ...query, pendingCount }),
        ).toMatchObject({
            kind: 'ok',
            data: { items: [{ id: 5 }], count: 3, totalPages: 3 },
        });
    }
});

test('restarts a shifted queue once and discards the stale prefix and count', async () => {
    const batches = [
        group([row(6), row(5)], 1, 4),
        group([row(5), row(4)], 2, 4),
        group([row(5), row(4)], 1, 3),
        group([row(3)], 2, 3),
    ];
    const pages: number[] = [];
    const api = createApiServices(async (path) => {
        pages.push(
            Number(
                new URL(path, 'https://example.test').searchParams.get('page'),
            ),
        );
        return Response.json(batches.shift());
    });
    expect(
        await api.moderation.list({
            ...query,
            page: 1,
            pageSize: 3,
            pendingCount: 4,
        }),
    ).toMatchObject({
        kind: 'ok',
        data: { items: [{ id: 5 }, { id: 4 }, { id: 3 }], count: 3 },
    });
    expect(pages).toEqual([1, 2, 1, 2]);
});

test('leaving a city stops subsequent mixed-page requests', async () => {
    const controller = new AbortController();
    let reads = 0;
    const api = createApiServices(async (_path, init) => {
        reads++;
        expect(init?.signal).toBe(controller.signal);
        controller.abort();
        return Response.json(
            group([row(1, 'robota_ua'), row(2, 'robota_ua')], 1, 100),
        );
    });
    await expect(
        api.moderation.list(query, controller.signal),
    ).rejects.toMatchObject({ name: 'AbortError' });
    expect(reads).toBe(1);
});

test('a short queue can end in the first mixed batch, even when the other site has thousands left', async () => {
    let reads = 0;
    const api = createApiServices(async () => {
        reads++;
        return Response.json(group([row(1, 'robota_ua'), row(2)], 1, 9000));
    });
    expect(
        await api.moderation.list({
            ...query,
            page: 1,
            pageSize: 20,
            pendingCount: 1,
        }),
    ).toMatchObject({
        kind: 'ok',
        data: { items: [{ id: 2 }], count: 1, totalPages: 1 },
    });
    expect(reads).toBe(1);
});

test('upcoming calls do not expose incomplete results on failure, repeated IDs or moving page boundaries', async () => {
    const example = Object.values(
        spec.paths['/api/v1/client/resumes/{id}/'].get.responses['200'].content[
            'application/json'
        ].examples,
    )[0].value;
    const call = {
        ...example,
        id: 1,
        note: { ...example.note, call_at: '2099-01-01T10:00:00Z' },
    };
    for (const next of [
        () => Response.json(group([call], 2, 3)),
        () => Response.json(group([], 2, 2)),
        () => Response.json({ detail: 'Error' }, { status: 503 }),
    ]) {
        let reads = 0;
        const api = createApiServices(async () =>
            ++reads === 1
                ? Response.json(group([call, { ...call, id: 2 }], 1, 3))
                : next(),
        );
        expect(await api.notifications.upcoming()).toMatchObject({
            kind: 'error',
        });
        expect(reads).toBe(2);
    }
});

test('a stalled schedule page is aborted and returns an error instead of an empty schedule', async () => {
    const timeout = new AbortController();
    const clock = vi
        .spyOn(AbortSignal, 'timeout')
        .mockReturnValue(timeout.signal);
    try {
        const api = createApiServices(async (_path, init) => {
            return new Promise<Response>((_, reject) => {
                init?.signal?.addEventListener(
                    'abort',
                    () => reject(new Error('timeout')),
                    { once: true },
                );
            });
        });
        const pending = api.notifications.upcoming(
            new AbortController().signal,
        );
        expect(clock).toHaveBeenCalledWith(15000);
        timeout.abort();
        await expect(pending).resolves.toMatchObject({
            kind: 'error',
            code: 'network',
        });
    } finally {
        clock.mockRestore();
    }
});
