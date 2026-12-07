import { describe, it, expect, vi } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import { createApiServices } from '../src/shared/api/services';
import type { Result } from '../src/shared/api/contracts';
const data = <T>(r: Result<T>): T => {
  if (r.kind !== 'ok') throw Error(JSON.stringify(r));
  return r.data;
};
const setup = async () => {
  const m = createMockServices();
  await m.services.auth.login('admin', 'demo');
  return m;
};
describe('D41–D43 city settings', () => {
  it('selects canonical demo catalog IDs and rejects arbitrary names and duplicate selection', async () => {
    const { services: s } = await setup();
    const options = data(await s.cities.search('Хар'));
    expect(options).toHaveLength(1);
    expect(options[0].sources.work).toMatch(/^demo-/);
    expect(await s.cities.create({ name: 'Invented' })).toMatchObject({
      kind: 'error',
      code: 'validation',
    });
    const c = data(
      await s.cities.create({
        name: options[0].name,
        catalogKey: options[0].key,
      }),
    );
    expect(c.sources.work).toMatchObject({
      externalId: options[0].sources.work,
      enabled: false,
      ageFrom: null,
      ageTo: null,
    });
    expect(
      await s.cities.create({
        name: options[0].name,
        catalogKey: options[0].key,
      }),
    ).toMatchObject({ kind: 'error', status: 409 });
  });
  it('validates both age bounds atomically while preserving false, null and omitted source settings', async () => {
    const { services: s } = await setup(),
      before = data(await s.cities.detail(1));
    for (const patch of [
      { ageFrom: 13 },
      { ageFrom: 66 },
      { ageTo: 28 },
      { ageTo: 66 },
      { ageFrom: 40, ageTo: 30 },
      { ageFrom: 18.5 },
    ])
      expect(
        await s.cities.update(1, { sources: { work: patch } }),
      ).toMatchObject({
        kind: 'error',
        code: 'validation',
      });
    expect(data(await s.cities.detail(1))).toEqual(before);
    const next = data(
      await s.cities.update(1, {
        sources: { work: { enabled: false, ageFrom: null, ageTo: null } },
      }),
    );
    expect(next.sources.work).toMatchObject({
      enabled: false,
      ageFrom: null,
      ageTo: null,
    });
    expect(next.sources.robotaua).toEqual(before.sources.robotaua);
    expect(
      await s.cities.update(1, {
        sources: { work: { externalId: '', enabled: true } },
      }),
    ).toMatchObject({ kind: 'error', code: 'validation' });
  });
  it('disables and deletes only settings, keeps resumes/subscriptions and records city audit events', async () => {
    const { services: s } = await setup();
    const before = data(await s.candidates.list({ page: 1, pageSize: 100 })),
      subscriptions = data(await s.subscriptions.list());
    await s.cities.update(1, { sources: { work: { enabled: false } } });
    expect(await s.cities.remove(1)).toEqual({ kind: 'ok', data: undefined });
    expect(await s.cities.detail(1)).toMatchObject({
      kind: 'error',
      status: 404,
    });
    expect(data(await s.candidates.list({ page: 1, pageSize: 100 }))).toEqual(
      before,
    );
    expect(data(await s.subscriptions.list())).toEqual(subscriptions);
    expect(
      data(await s.audit.list({ page: 1, pageSize: 100, event: 'city.delete' }))
        .items[0],
    ).toMatchObject({
      objectType: 'city',
      objectId: 1,
      user: { username: 'admin' },
    });
  });
  it('keeps failed mutations unchanged and enforces administrator access', async () => {
    const m = await setup(),
      s = m.services,
      before = data(await s.cities.detail(1));
    m.setScenario('cities.update', 'error');
    expect(
      await s.cities.update(1, { sources: { work: { ageTo: 60 } } }),
    ).toMatchObject({
      kind: 'error',
      status: 503,
    });
    expect(data(await s.cities.detail(1))).toEqual(before);
    await s.auth.login('client', 'demo');
    expect(await s.cities.search('Киев')).toMatchObject({
      kind: 'error',
      status: 403,
    });
    expect(await s.cities.remove(1)).toMatchObject({
      kind: 'error',
      status: 403,
    });
  });
  it('restores saved settings and deleted cities after refresh while preserving audit', async () => {
    const values = new Map<string, string>(),
      storage = {
        getItem: (k: string) => values.get(k) ?? null,
        setItem: (k: string, v: string) => {
          values.set(k, v);
        },
        removeItem: (k: string) => {
          values.delete(k);
        },
      };
    const first = createMockServices(storage);
    await first.services.auth.login('admin', 'demo');
    await first.services.cities.update(1, {
      sources: { work: { ageTo: 60, enabled: false } },
    });
    await first.services.cities.remove(2);
    const next = createMockServices(storage);
    await next.services.auth.login('admin', 'demo');
    expect(
      data(await next.services.cities.detail(1)).sources.work,
    ).toMatchObject({
      ageTo: 60,
      enabled: false,
    });
    expect(await next.services.cities.detail(2)).toMatchObject({
      kind: 'error',
      status: 404,
    });
    expect(
      data(
        await next.services.audit.list({
          page: 1,
          pageSize: 100,
          event: 'city.delete',
        }),
      ).count,
    ).toBe(1);
    next.reset();
    expect(values.has('crm-demo-cities-v1')).toBe(false);
  });
  it('does not fabricate catalog or removal endpoints in the real adapter', async () => {
    const fetcher = vi.fn(),
      s = createApiServices(fetcher);
    expect(await s.cities.search('Киев')).toMatchObject({
      kind: 'unavailable',
      capability: 'A10',
    });
    expect(
      await s.cities.create({ name: 'Киев', catalogKey: 'demo-kyiv' }),
    ).toMatchObject({
      kind: 'unavailable',
      capability: 'A10',
    });
    expect(await s.cities.remove(1)).toMatchObject({
      kind: 'unavailable',
      capability: 'A09',
    });
    expect(fetcher).not.toHaveBeenCalled();
  });
});
