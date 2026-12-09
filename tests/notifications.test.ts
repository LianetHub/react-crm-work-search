import { it, expect } from 'vitest';
import { createApiServices } from '../src/shared/api/services';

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
                              cities: [
                                  { residence_city: 'Дніпро', new_count: 2 },
                              ],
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
        status: 200,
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
