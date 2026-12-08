import { describe, expect, it, vi } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import { createApiServices } from '../src/shared/api/services';
import type { Result } from '../src/shared/api/contracts';

const value = <T>(result: Result<T>): T => {
  if (result.kind !== 'ok') throw new Error(JSON.stringify(result));
  return result.data;
};
const query = { page: 1, pageSize: 4, accepted: false, skipped: false };
async function setup() {
  const mock = createMockServices();
  await mock.services.auth.login('admin', 'demo');
  return mock;
}

describe('shared moderation queue and confirmed purge (D32/D33)', () => {
  it('shares skips across administrators without expiry and records actor/time once', async () => {
    const mock = await setup();
    const { moderation, auth, audit } = mock.services;
    expect(await moderation.skip(101, 0)).toEqual({
      kind: 'ok',
      data: undefined,
    });
    await moderation.skip(101, 1);
    await auth.logout();
    await auth.login('admin2', 'demo');
    mock.setNow('2028-01-01T10:00:00.000Z');
    expect(
      value(await moderation.list(query)).items.map((c) => c.id),
    ).not.toContain(101);
    expect(
      value(await moderation.list({ ...query, skipped: true })).items.map(
        (c) => c.id,
      ),
    ).toContain(101);
    const events = value(
      await audit.list({ page: 1, pageSize: 100, event: 'resume.skip' }),
    ).items;
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({
      objectId: 101,
      user: { username: 'admin' },
      occurredAt: '2026-12-04T09:00:00.000Z',
    });
  });

  it('sorts each list by arrival and filters sources before pagination', async () => {
    const mock = await setup();
    const row = value(await mock.services.moderation.detail(101));
    mock.addQueueCandidate({
      ...row,
      id: 501,
      createdAt: '2026-12-04T08:30:00Z',
    });
    mock.addQueueCandidate({
      ...row,
      id: 502,
      createdAt: '2026-12-04T08:45:00Z',
    });
    const list = value(
      await mock.services.moderation.list({
        ...query,
        source: 'work',
        pageSize: 1,
      }),
    );
    expect(list.items.map((c) => c.id)).toEqual([502]);
    expect(list.count).toBe(3);
    await mock.services.moderation.skip(501, 0);
    await mock.services.moderation.skip(502, 0);
    expect(
      value(
        await mock.services.moderation.list({ ...query, skipped: true }),
      ).items.map((c) => c.id),
    ).toEqual([502, 501]);
  });

  it('purges all ages and skipped rows in selected sources, preserving approved resumes and client data', async () => {
    const mock = await setup();
    const { moderation, candidates, auth, audit } = mock.services;
    const row = value(await moderation.detail(101));
    mock.addQueueCandidate({
      ...row,
      id: 503,
      createdAt: '2020-01-01T00:00:00Z',
    });
    await moderation.skip(101, 0);
    await auth.login('client', 'demo');
    await candidates.setNote(1, 'Личная заметка');
    await candidates.setStatus(1, 'hired');
    await auth.login('admin', 'demo');
    const preview = value(await moderation.previewPurge({ sources: ['work'] }));
    expect(preview.count).toBe(2);
    expect(
      await moderation.purge({
        sources: ['work'],
        confirmationToken: preview.token,
      }),
    ).toEqual({ kind: 'ok', data: { deleted: 2 } });
    expect(await moderation.detail(101)).toMatchObject({
      kind: 'error',
      status: 404,
    });
    expect(await moderation.detail(503)).toMatchObject({
      kind: 'error',
      status: 404,
    });
    expect(await moderation.detail(102)).toMatchObject({ kind: 'ok' });
    expect(await moderation.detail(1)).toMatchObject({ kind: 'ok' });
    expect(
      value(await audit.list({ page: 1, pageSize: 100, event: 'resume.purge' }))
        .items[0],
    ).toMatchObject({ body: { deleted: 2, sources: ['work'], period: 'all' } });
    await auth.login('client', 'demo');
    expect(await candidates.note(1)).toEqual({
      kind: 'ok',
      data: 'Личная заметка',
    });
    expect(await candidates.status(1)).toEqual({ kind: 'ok', data: 'hired' });
  });

  it('rejects changed composition even when the count stays equal; requires a new preview', async () => {
    const mock = await setup();
    const { moderation } = mock.services;
    const row = value(await moderation.detail(101));
    const preview = value(
      await moderation.previewPurge({ sources: ['work', 'robotaua'] }),
    );
    await moderation.approve(101, '+380000000000', 0);
    mock.addQueueCandidate({ ...row, id: 504 });
    expect(
      await moderation.purge({
        sources: ['work', 'robotaua'],
        confirmationToken: preview.token,
      }),
    ).toMatchObject({ kind: 'error', status: 409 });
    expect(value(await moderation.list(query)).count).toBe(2);
    const fresh = value(
      await moderation.previewPurge({ sources: ['work', 'robotaua'] }),
    );
    expect(
      await moderation.purge({
        sources: ['robotaua', 'work'],
        confirmationToken: fresh.token,
      }),
    ).toMatchObject({ kind: 'ok', data: { deleted: 2 } });
    expect(
      await moderation.purge({
        sources: ['robotaua', 'work'],
        confirmationToken: fresh.token,
      }),
    ).toMatchObject({ kind: 'error', status: 409 });
  });

  it('rejects empty scope, missing/mismatched confirmation, other administrators and client access', async () => {
    const mock = await setup();
    const { moderation, auth } = mock.services;
    expect(await moderation.previewPurge({ sources: [] })).toMatchObject({
      kind: 'error',
      status: 400,
    });
    expect(
      await moderation.purge({ sources: ['work'], confirmationToken: '' }),
    ).toMatchObject({
      kind: 'error',
      status: 409,
    });
    const preview = value(await moderation.previewPurge({ sources: ['work'] }));
    expect(
      await moderation.purge({
        sources: ['robotaua'],
        confirmationToken: preview.token,
      }),
    ).toMatchObject({ kind: 'error', status: 409 });
    await auth.login('admin2', 'demo');
    expect(
      await moderation.purge({
        sources: ['work'],
        confirmationToken: preview.token,
      }),
    ).toMatchObject({ kind: 'error', status: 409 });
    await auth.login('client', 'demo');
    expect(await moderation.previewPurge({ sources: ['work'] })).toMatchObject({
      kind: 'error',
      status: 403,
    });
    expect(await moderation.skip(101, 0)).toMatchObject({
      kind: 'error',
      status: 403,
    });
  });

  it('checks composition when a pending purge completes and does not mutate on failure', async () => {
    const mock = await setup();
    const { moderation } = mock.services;
    const preview = value(await moderation.previewPurge({ sources: ['work'] }));
    mock.setScenario('moderation.purge', 'loading');
    const pending = moderation.purge({
      sources: ['work'],
      confirmationToken: preview.token,
    });
    mock.addQueueCandidate({ ...value(await moderation.detail(101)), id: 505 });
    mock.release('moderation.purge');
    expect(await pending).toMatchObject({ kind: 'error', status: 409 });
    expect(value(await moderation.list(query)).count).toBe(3);
  });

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
});
