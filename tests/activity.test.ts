import { createApiServices } from '../src/shared/api/services';
import { describe, it, expect } from 'vitest';
import {
  activityPeriod,
  activityLocation,
  activityUrl,
  eventLabel,
} from '../src/shared/api/activity';
import { createMockServices } from '../src/shared/mocks/services';
import type { Result } from '../src/shared/api/contracts';
const data = <T>(r: Result<T>): T => {
  if (r.kind !== 'ok') throw Error(JSON.stringify(r));
  return r.data;
};
describe('D48/D49 audit log', () => {
  it('never sends unsupported filters or invents delivery in API mode', async () => {
    let calls = 0;
    const api = createApiServices(async () => {
      calls++;
      throw Error('unexpected request');
    });
    for (const result of [
      await api.audit.employees(),
      await api.audit.summary(),
      await api.audit.list({ page: 1, pageSize: 6, system: true }),
      await api.audit.list({ page: 1, pageSize: 6, event: 'resume.skip' }),
    ])
      expect(result.kind).toBe('unavailable');
    expect(calls).toBe(0);
  });
  it('uses inclusive Kyiv dates with exclusive UTC end and preserves invalid URLs', () => {
    expect(
      activityPeriod(
        { from: '2026-03-29', to: '2026-03-29' },
        '2026-12-06T09:00:00Z',
      ),
    ).toMatchObject({
      kind: 'ok',
      data: {
        startAt: '2026-03-28T22:00:00.000Z',
        endAt: '2026-03-29T21:00:00.000Z',
      },
    });
    expect(
      activityPeriod(
        { from: '2026-12-06', to: '2026-12-06' },
        '2026-12-06T09:00:00Z',
      ),
    ).toMatchObject({
      kind: 'ok',
      data: { endAt: '2026-12-06T09:00:00.000Z' },
    });
    for (const q of [
      { from: '2026-02-31', to: '2026-03-01' },
      { from: '2026-12-07', to: '2026-12-07' },
      { from: '2026-12-05' },
      { from: '2026-12-05', to: '2026-12-04' },
    ])
      expect(activityPeriod(q, '2026-12-06T09:00:00Z').kind).toBe('error');
    const q = activityLocation(
      '?username=admin&event=resume.approved&from=bad&to=2026-12-02&page=2',
    );
    expect(activityLocation(activityUrl(q).split('?')[1])).toEqual(q);
    expect(eventLabel('future.event')).toBe('future.event');
  });
  it('combines filters, excludes right bound and sorts instants before pagination', async () => {
    const m = createMockServices(),
      s = m.services;
    await s.auth.login('admin', 'demo');
    m.setAuditEntries([
      {
        id: 1,
        occurredAt: '2026-12-04T11:00:00+02:00',
        user: { id: 1, username: 'admin' },
        event: 'resume.approved',
        objectType: 'resume',
        objectId: 1,
        requestId: 'a',
        body: {},
      },
      {
        id: 2,
        occurredAt: '2026-12-04T09:01:00Z',
        user: null,
        event: 'resume.autoapprove',
        objectType: 'resume',
        objectId: 2,
        requestId: 'b',
        body: {},
      },
    ]);
    const q = {
      page: 1,
      pageSize: 6,
      startAt: '2026-12-04T09:00:00Z',
      endAt: '2026-12-04T09:01:00Z',
      username: 'admin',
      event: 'resume.approved',
    };
    expect(data(await s.audit.list(q)).items.map((e) => e.id)).toEqual([1]);
    expect(data(await s.audit.list({ page: 1, pageSize: 1 })).items[0].id).toBe(
      2,
    );
    expect(
      data(
        await s.audit.list({ page: 1, pageSize: 6, system: true }),
      ).items.map((e) => e.id),
    ).toEqual([2]);
    expect(
      (await s.audit.list({ ...q, startAt: q.endAt, endAt: q.startAt })).kind,
    ).toBe('error');
  });
  it('keeps global activity and delivery separate from filters and denies clients', async () => {
    const m = createMockServices(),
      s = m.services;
    await s.auth.login('admin', 'demo');
    m.setAuditDelivery('error');
    expect(data(await s.audit.summary()).delivery.state).toBe('error');
    expect(data(await s.audit.employees()).length).toBeGreaterThan(0);
    expect(
      data(await s.audit.list({ page: 1, pageSize: 6, event: 'missing' }))
        .count,
    ).toBe(0);
    expect(data(await s.audit.summary()).recent.length).toBeGreaterThan(0);
    await s.auth.login('client', 'demo');
    for (const r of [
      await s.audit.summary(),
      await s.audit.employees(),
      await s.audit.list({ page: 1, pageSize: 6 }),
    ])
      expect(r).toMatchObject({ kind: 'error', status: 403 });
  });
});
