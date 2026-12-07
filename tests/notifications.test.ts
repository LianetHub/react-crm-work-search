import { describe, it, expect } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import { createApiServices } from '../src/shared/api/services';

describe('notification events and source checkpoints are independent', () => {
  it('persists read events per account without acknowledging resume arrivals', async () => {
    const mock = createMockServices(),
      s = mock.services;
    await s.auth.login('client', 'demo');
    const before = await s.notifications.counts();
    expect(await s.notifications.markRead('demo-notification-1')).toEqual({
      kind: 'ok',
      data: undefined,
    });
    expect(await s.notifications.list()).toMatchObject({
      kind: 'ok',
      data: expect.arrayContaining([
        expect.objectContaining({ id: 'demo-notification-1', read: true }),
      ]),
    });
    expect(await s.notifications.counts()).toEqual(before);
    await s.auth.logout();
    await s.auth.login('client', 'demo');
    expect(await s.notifications.list()).toMatchObject({
      kind: 'ok',
      data: expect.arrayContaining([
        expect.objectContaining({ id: 'demo-notification-1', read: true }),
      ]),
    });
    await s.auth.login('admin', 'demo');
    expect(await s.notifications.list()).toMatchObject({
      kind: 'ok',
      data: expect.arrayContaining([
        expect.objectContaining({ id: 'demo-notification-1', read: false }),
      ]),
    });
  });
  it('does not expose events from sources with no subscription or history', async () => {
    const mock = createMockServices();
    await mock.services.auth.login('client', 'demo');
    mock.setSubscriptions([
      { source: 'work', state: 'none', endsAt: null, hasHistory: false },
      { source: 'robotaua', state: 'none', endsAt: null, hasHistory: false },
    ]);
    expect(await mock.services.notifications.list()).toEqual({
      kind: 'ok',
      data: [],
    });
    expect(
      await mock.services.notifications.markRead('demo-notification-1'),
    ).toMatchObject({
      kind: 'error',
      status: 403,
    });
  });
  it('acknowledges only arrivals through the captured timestamp, without reading events', async () => {
    const mock = createMockServices(),
      s = mock.services;
    await s.auth.login('client', 'demo');
    const counts = await s.notifications.counts();
    if (counts.kind !== 'ok') throw Error('counts');
    mock.addArrival({
      source: 'work',
      city: 'Дніпро',
      visibleAt: '2026-12-04T09:00:01.000Z',
    });
    expect(await s.notifications.acknowledge('work', counts.data.asOf)).toEqual(
      {
        kind: 'ok',
        data: undefined,
      },
    );
    expect(await s.notifications.counts()).toMatchObject({
      kind: 'ok',
      data: {
        sources: expect.arrayContaining([
          expect.objectContaining({ source: 'work', count: 1 }),
        ]),
      },
    });
    expect(await s.notifications.list()).toMatchObject({
      kind: 'ok',
      data: expect.arrayContaining([
        expect.objectContaining({ id: 'demo-notification-1', read: false }),
      ]),
    });
  });
  it('restores synthetic read state after runtime recreation and tolerates corrupt storage', async () => {
    const values = new Map<string, string>();
    const storage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => {
        values.set(key, value);
      },
      removeItem: (key: string) => {
        values.delete(key);
      },
    };
    const first = createMockServices(storage);
    await first.services.auth.login('client', 'demo');
    await first.services.notifications.markRead('demo-notification-1');
    const next = createMockServices(storage);
    await next.services.auth.login('client', 'demo');
    expect(await next.services.notifications.list()).toMatchObject({
      kind: 'ok',
      data: expect.arrayContaining([
        expect.objectContaining({ id: 'demo-notification-1', read: true }),
      ]),
    });
    values.set('crm-demo-read-events-v1', 'invalid');
    expect(() => createMockServices(storage)).not.toThrow();
  });
  it('passes the captured server as_of unchanged and never invents a feed endpoint', async () => {
    const requests: { path: string; init?: RequestInit }[] = [];
    const asOf = '2026-12-04T08:17:23.123Z';
    const api = createApiServices(async (path, init) => {
      requests.push({ path, init });
      return Response.json(
        path.endsWith('/ack/')
          ? { source: 'work_ua', seen_through_at: asOf }
          : {
              as_of: asOf,
              sources: [
                {
                  source: 'work_ua',
                  new_count: 2,
                  cities: [{ residence_city: 'Дніпро', new_count: 2 }],
                },
              ],
            },
      );
    });
    const counts = await api.notifications.counts();
    expect(counts.kind).toBe('ok');
    if (counts.kind !== 'ok') throw Error('counts');
    expect(
      await api.notifications.acknowledge('work', counts.data.asOf),
    ).toEqual({
      kind: 'ok',
      data: undefined,
    });
    expect(JSON.parse(String(requests[1]!.init?.body))).toEqual({
      source: 'work_ua',
      as_of: asOf,
    });
    expect(await api.notifications.list()).toMatchObject({
      kind: 'unavailable',
      capability: 'A13',
    });
    expect(await api.notifications.markRead('1')).toMatchObject({
      kind: 'unavailable',
      capability: 'A13',
    });
    expect(
      await api.notifications.scheduleCallback({
        candidateId: 1,
        dueAt: '2026-12-07T12:15:00.000Z',
      }),
    ).toMatchObject({
      kind: 'unavailable',
      capability: 'A22',
    });
    expect(requests).toHaveLength(2);
  });
});
