import { it, expect } from 'vitest';
import { createApiServices } from '../src/shared/api/services';

it('passes the captured server as_of unchanged for the new resume counter ACK', async () => {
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
                              duplicate_count: 1,
                              cities: [
                                  {
                                      residence_city: 'Дніпро',
                                      new_count: 2,
                                      duplicate_count: 1,
                                  },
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
    expect(requests).toHaveLength(2);
});
