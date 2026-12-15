import { expect, test } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import { resumeExample } from './support/contract-examples';

test('newest keeps the server status order and pagination without fetching other pages or candidate details', async () => {
    const requests: string[] = [];
    const api = createApiServices(async (path) => {
        requests.push(path);
        const older = {
            ...resumeExample,
            id: 1,
            visible_at: '2026-12-01T10:00:00Z',
            note: {
                ...resumeExample.note,
                status_changed_at: '2026-12-15T10:00:00Z',
            },
        };
        const newer = {
            ...resumeExample,
            id: 2,
            visible_at: '2026-12-09T10:00:00Z',
            note: { ...resumeExample.note, status_changed_at: null },
        };
        return Response.json({
            current_page: 2,
            total_pages: 3,
            page_size: 2,
            items_on_page: 2,
            count: 6,
            next: null,
            previous: null,
            results: [older, newer],
        });
    });
    const result = await api.candidates.list({
        page: 2,
        pageSize: 2,
        ordering: 'newest',
        statuses: ['new'],
    });
    expect(requests).toHaveLength(1);
    const params = new URL(requests[0], 'https://example.test').searchParams;
    expect(Object.fromEntries(params)).toMatchObject({
        page: '2',
        page_size: '2',
        ordering: 'newest',
        status: 'new',
    });
    expect(result).toMatchObject({
        kind: 'ok',
        data: {
            page: 2,
            count: 6,
            items: [
                {
                    id: 1,
                    personal: { statusChangedAt: '2026-12-15T10:00:00Z' },
                },
                { id: 2, personal: { statusChangedAt: null } },
            ],
        },
    });
});
