import { it, expect, vi } from 'vitest';
import { createApiServices } from '../src/shared/api/services';

it('leaves real skip, preview and purge unavailable without sending HTTP', async () => {
    const transport = vi.fn();
    const api = createApiServices(transport);
    expect(await api.moderation.skip(101, 0)).toMatchObject({
        kind: 'unavailable',
        capability: 'A11',
    });
    expect(
        await api.moderation.previewPurge({ sources: ['work'] }),
    ).toMatchObject({
        kind: 'unavailable',
        capability: 'A16',
    });
    expect(
        await api.moderation.purge({
            sources: ['work'],
            confirmationToken: 'test',
        }),
    ).toMatchObject({ kind: 'unavailable', capability: 'A16' });
    expect(
        await api.moderation.list({
            page: 1,
            pageSize: 4,
            accepted: false,
            skipped: true,
        }),
    ).toMatchObject({ kind: 'unavailable', capability: 'A11' });
    expect(transport).not.toHaveBeenCalled();
});

it('lists pending without source while skipped false reaches HTTP', async () => {
    const calls: string[] = [];
    const api = createApiServices(async (path) => {
        calls.push(path);
        return Response.json({
            count: 0,
            page_size: 4,
            current_page: 1,
            total_pages: 1,
            items_on_page: 0,
            results: [],
        });
    });

    expect(
        await api.moderation.list({
            page: 1,
            pageSize: 4,
            accepted: false,
            skipped: false,
        }),
    ).toMatchObject({ kind: 'ok', data: { count: 0, items: [] } });
    expect(calls[0]).toContain('/api/v1/admin/resumes/');
    expect(calls[0]).toContain('accepted=false');
    expect(calls[0]).not.toContain('source=');
});
