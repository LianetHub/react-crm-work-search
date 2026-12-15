import { expect, test } from 'vitest';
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
    const conflict = cityBreakdown({ ...source, total: 0 });
    expect(conflict.conflict).toBe(true);
    expect(conflict.rows.map((r) => r.metrics.total)).toEqual([41, 0]);
});
