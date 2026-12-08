import { describe, expect, it, vi } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import { createMockSettings } from '../src/shared/mocks/settings';
import { createApiServices } from '../src/shared/api/services';
import {
  supportAddress,
  telegramDestination,
} from '../src/shared/api/settings';
import { resolveRoute, safeReturnTo } from '../src/app/route-map';
import type { Result } from '../src/shared/api/contracts';

const unwrap = <T>(result: Result<T>): T => {
  if (result.kind !== 'ok') {
    throw new Error(JSON.stringify(result));
  }
  return result.data;
};
const direction = (destination = '@demo_channel') => ({
  name: 'Резюме',
  destination,
  enabled: true,
  events: ['resume.approved'],
});
function demo() {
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
  const audit = vi.fn();
  const settings = createMockSettings(
    storage,
    () => '2026-12-06T09:00:00Z',
    audit,
  );
  return { settings, storage, values, audit };
}
describe('application settings', () => {
  it('normalizes contacts and rejects unsafe schemes', () => {
    expect(supportAddress('@support_crm')).toBe('https://t.me/support_crm');
    expect(supportAddress('help@example.com')).toBe('mailto:help@example.com');
    for (const address of [
      'javascript:alert(1)',
      'data:text/plain,x',
      'http://example.com',
      'https://user:pass@example.com',
    ]) {
      expect(supportAddress(address)).toBeUndefined();
    }
    expect(telegramDestination(' @Demo_Channel ')).toBe('@demo_channel');
    expect(telegramDestination('-10012345678')).toBe('-10012345678');
  });
  it('protects role routes and preserves legacy query/hash', () => {
    expect(safeReturnTo('admin', '/admin/autoload?city=1#form')).toBe(
      '/admin/settings/autoload?city=1#form',
    );
    expect(resolveRoute('/admin/settings', 'admin')).toEqual({
      kind: 'redirect',
      to: '/admin/settings/telegram',
    });
    expect(resolveRoute('/admin/settings/support', 'admin')).toEqual({
      kind: 'redirect',
      to: '/admin/settings/telegram',
    });
    for (const tab of ['telegram', 'autoload', 'appearance']) {
      expect(resolveRoute('/admin/settings/' + tab, 'client')).toEqual({
        kind: 'error',
        code: 403,
      });
      expect(resolveRoute('/admin/settings/' + tab, 'admin').kind).toBe('page');
    }
  });
  it('allows clients to read only support and never falls back from the API', async () => {
    const { services } = createMockServices();
    expect(await services.settings.support()).toMatchObject({
      kind: 'error',
      status: 401,
    });
    await services.auth.login('client', 'demo');
    expect((await services.settings.support()).kind).toBe('ok');
    for (const result of [
      await services.settings.telegram(),
      await services.settings.delivery(),
      await services.settings.saveSupport(null, 0),
      await services.settings.connectBot('demo-token', 0),
    ]) {
      expect(result).toMatchObject({ kind: 'error', status: 403 });
    }
    const transport = vi.fn();
    const api = createApiServices(transport).settings;
    const results = await Promise.all([
      api.support(),
      api.telegram(),
      api.delivery(),
      api.saveSupport(null, 0),
      api.connectBot('secret', 0),
      api.disconnectBot(0),
      api.saveDirection(direction(), 0),
      api.removeDirection('1', 0),
      api.checkDirection('@demo_channel'),
      api.testDirection('1'),
    ]);
    expect(results.every((r) => r.kind === 'unavailable')).toBe(true);
    expect(transport).not.toHaveBeenCalled();
  });
  it('persists nonsensitive configuration, protects revisions and resets demo', () => {
    const { settings, storage, values, audit } = demo();
    unwrap(
      settings.saveSupport({ name: 'Помощь', address: '@support_crm' }, 0),
    );
    expect(settings.saveSupport(null, 0)).toMatchObject({
      kind: 'error',
      status: 409,
    });
    expect(settings.connectBot('real-secret', 0)).toMatchObject({
      kind: 'error',
      status: 400,
    });
    unwrap(settings.connectBot('demo-token', 0));
    unwrap(settings.saveDirection(direction(), 1));
    const stored = JSON.stringify([...values.values()]);
    expect(stored).not.toContain('demo-token');
    expect(stored).not.toContain('real-secret');
    const restored = createMockSettings(storage, () => '', audit);
    expect(unwrap(restored.support()).contact?.name).toBe('Помощь');
    expect(unwrap(restored.telegram()).directions).toHaveLength(1);
    expect(
      settings.saveDirection(direction('@other_channel'), 1),
    ).toMatchObject({ kind: 'error', status: 409 });
    settings.reset();
    expect(unwrap(settings.telegram()).bot).toBeNull();
    expect(unwrap(settings.telegram()).directions).toEqual([]);
  });
  it('checks enabled directions, duplicates and permissions without HTTP', () => {
    const { settings } = demo();
    expect(settings.saveDirection(direction(), 0).kind).toBe('error');
    unwrap(settings.connectBot('demo-token', 0));
    expect(settings.saveDirection({ ...direction(), events: [] }, 1).kind).toBe(
      'error',
    );
    expect(settings.saveDirection(direction('@demo_denied'), 1)).toMatchObject({
      kind: 'error',
      status: 403,
    });
    unwrap(settings.saveDirection(direction(), 1));
    expect(settings.saveDirection(direction('@DEMO_CHANNEL'), 2)).toMatchObject(
      { kind: 'error', status: 400 },
    );
    unwrap(
      settings.saveDirection(
        { ...direction('unverified draft'), enabled: false, events: [] },
        2,
      ),
    );
    expect(unwrap(settings.telegram()).directions).toHaveLength(2);
  });
  it('delivers only new selected events, keeps tests separate, and aggregates partial errors', () => {
    const { settings } = demo();
    settings.observe('resume.approved');
    unwrap(settings.connectBot('demo-token', 0));
    unwrap(settings.saveDirection(direction(), 1));
    unwrap(settings.saveDirection(direction('@demo_error'), 2));
    expect(unwrap(settings.delivery()).state).toBe('unknown');
    unwrap(settings.testDirection('1'));
    expect(unwrap(settings.delivery()).state).toBe('unknown');
    settings.observe('resume.skip');
    expect(unwrap(settings.delivery()).state).toBe('unknown');
    settings.observe('resume.approve');
    expect(unwrap(settings.delivery()).state).toBe('pending');
    expect(unwrap(settings.delivery())).toMatchObject({
      state: 'partial-error',
      enabled: 2,
      failed: 1,
    });
  });
  it('cancels queued events on destination change, disable, delete and disconnect', () => {
    for (const operation of ['move', 'disable', 'delete', 'disconnect']) {
      const { settings } = demo();
      unwrap(settings.connectBot('demo-token', 0));
      unwrap(settings.saveDirection(direction(), 1));
      settings.observe('resume.approved');
      if (operation === 'move') {
        unwrap(
          settings.saveDirection(
            { ...direction('@other_channel'), id: '1' },
            2,
          ),
        );
      }
      if (operation === 'disable') {
        unwrap(
          settings.saveDirection(
            { ...direction(), id: '1', enabled: false },
            2,
          ),
        );
      }
      if (operation === 'delete') {
        unwrap(settings.removeDirection('1', 2));
      }
      if (operation === 'disconnect') {
        unwrap(settings.disconnectBot(2));
      }
      expect(['pending', 'delivered']).not.toContain(
        unwrap(settings.delivery()).state,
      );
    }
  });
  it('records settings changes and simulates failures without losing data', async () => {
    const mock = createMockServices();
    await mock.services.auth.login('admin', 'demo');
    mock.setScenario('settings.saveSupport', 'offline');
    expect(await mock.services.settings.saveSupport(null, 0)).toMatchObject({
      kind: 'error',
      code: 'network',
    });
    expect(
      unwrap(await mock.services.settings.support()).contact,
    ).not.toBeNull();
    mock.setScenario('settings.saveSupport', 'success');
    unwrap(await mock.services.settings.saveSupport(null, 0));
    const log = unwrap(
      await mock.services.audit.list({ page: 1, pageSize: 50 }),
    );
    expect(log.items.some((entry) => entry.event === 'settings.support')).toBe(
      true,
    );
  });
});
