import { describe, it, expect, vi } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import { createApiServices } from '../src/shared/api/services';
import type { Result } from '../src/shared/api/contracts';
const data = <T>(r: Result<T>): T => {
  if (r.kind !== 'ok') throw Error(JSON.stringify(r));
  return r.data;
};
const input = {
  displayName: 'Новый сотрудник',
  username: 'new.operator',
  password: 'Demo secret 42',
  role: 'client' as const,
};
const setup = async () => {
  const m = createMockServices();
  await m.services.auth.login('admin', 'demo');
  return m;
};
describe('Stage16 accounts', () => {
  it('creates both roles with service-assigned IDs, records actor and never returns the password', async () => {
    const m = await setup(),
      s = m.services;
    const before = data(await s.accounts.summary());
    const user = data(await s.accounts.create(input)),
      admin = data(
        await s.accounts.create({
          ...input,
          username: 'new.admin',
          role: 'admin',
        }),
      );
    expect(user).toMatchObject({
      displayName: input.displayName,
      role: 'client',
      lastActiveAt: null,
    });
    expect(user.id).toMatch(/^demo-account-/);
    expect(admin.id).not.toBe(user.id);
    expect(JSON.stringify(user)).not.toContain(input.password);
    const summary = data(await s.accounts.summary());
    expect(summary.users).toBe(before.users + 1);
    expect(summary.administrators).toBe(before.administrators + 1);
    expect(summary.activeToday).toBe(before.activeToday);
    const logs = data(
      await s.audit.list({ page: 1, pageSize: 100, event: 'account.create' }),
    );
    expect(logs.count).toBe(2);
    expect(logs.items[0].user?.username).toBe('admin');
    expect(JSON.stringify(logs)).not.toContain(input.password);
  });
  it('validates required fields and rejects a duplicate atomically', async () => {
    const s = (await setup()).services;
    for (const patch of [
      { displayName: '' },
      { username: '  ' },
      { password: '' },
    ])
      expect(await s.accounts.create({ ...input, ...patch })).toMatchObject({
        kind: 'error',
        code: 'validation',
      });
    const results = await Promise.all([
      s.accounts.create(input),
      s.accounts.create(input),
    ]);
    expect(results.filter((r) => r.kind === 'ok')).toHaveLength(1);
    expect(results.find((r) => r.kind === 'error')).toMatchObject({
      status: 409,
    });
    expect(
      data(await s.accounts.list({ page: 1, pageSize: 100, q: input.username }))
        .count,
    ).toBe(1);
  });
  it('preserves no-subscription access for a newly created client and accepts only its chosen password', async () => {
    const s = (await setup()).services;
    await s.accounts.create(input);
    const before = data(await s.subscriptions.list());
    await s.auth.logout();
    expect(await s.auth.login(input.username, 'wrong')).toMatchObject({
      kind: 'error',
      status: 401,
    });
    await s.auth.login(input.username, input.password);
    expect(data(await s.subscriptions.list())).toEqual([]);
    expect(data(await s.notifications.list())).toEqual([]);
    expect(await s.candidates.detail(1)).toMatchObject({
      kind: 'error',
      status: 403,
    });
    expect(
      data(await s.candidates.list({ page: 1, pageSize: 100 })).count,
    ).toBe(0);
    expect(await s.accounts.list({ page: 1, pageSize: 4 })).toMatchObject({
      kind: 'error',
      status: 403,
    });
    await s.auth.login('admin', 'demo');
    expect(data(await s.subscriptions.list())).toEqual(before);
  });
  it('persists synthetic account metadata and credentials without plaintext, restores login after refresh and resets', async () => {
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
    const a = data(await first.services.accounts.create(input));
    await first.services.auth.login(input.username, input.password);
    expect([...values.values()].join('')).not.toContain(input.password);
    const next = createMockServices(storage);
    expect(data(await next.services.auth.restore())?.id).toBe(a.id);
    await next.services.auth.logout();
    expect(
      await next.services.auth.login(input.username, input.password),
    ).toMatchObject({
      kind: 'ok',
    });
    next.reset();
    expect(
      await next.services.auth.login(input.username, input.password),
    ).toMatchObject({
      kind: 'error',
      status: 401,
    });
  });
  it('does not create on failure or after an in-flight administrator session ends, and API has no fabricated endpoint', async () => {
    const m = await setup();
    m.setScenario('accounts.create', 'error');
    expect(await m.services.accounts.create(input)).toMatchObject({
      kind: 'error',
      status: 503,
    });
    expect(
      data(
        await m.services.accounts.list({
          page: 1,
          pageSize: 100,
          q: input.username,
        }),
      ).count,
    ).toBe(0);
    m.setScenario('accounts.create', 'loading');
    const pending = m.services.accounts.create(input);
    await m.services.auth.logout();
    m.release('accounts.create');
    expect(await pending).toMatchObject({ kind: 'error' });
    const transport = vi.fn();
    const api = createApiServices(transport);
    expect(await api.accounts.create(input)).toMatchObject({
      kind: 'unavailable',
    });
    expect(await api.accounts.summary()).toMatchObject({ kind: 'unavailable' });
    expect(transport).not.toHaveBeenCalled();
  });
});
