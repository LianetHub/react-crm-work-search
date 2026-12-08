import { describe, expect, it } from 'vitest';
import {
  callbackReminderDueAt,
  callbackReminderFromDateTime,
  callbackReminderTitle,
  defaultCallbackCustomTime,
  formatCallbackReminderChip,
  formatCallbackReminderDue,
  normalizeCallbackTime,
  resolveCallbackReminderDue,
  roundCallbackMinutes,
} from '../src/features/candidates/model/callback-reminder';
import { createMockServices } from '../src/shared/mocks/services';
import { createApiServices } from '../src/shared/api/services';

describe('callback reminder presets', () => {
  it('adds fifteen minutes for the TZ scenario preset', () => {
    const now = new Date('2026-12-07T12:00:00.000Z');
    expect(callbackReminderDueAt('15m', now).toISOString()).toBe(
      '2026-12-07T12:15:00.000Z',
    );
  });

  it('schedules tomorrow at 10:00 local time', () => {
    const now = new Date(2026, 11, 7, 18, 30, 0);
    const due = callbackReminderDueAt('tomorrow10', now);
    expect(due.getFullYear()).toBe(2026);
    expect(due.getMonth()).toBe(11);
    expect(due.getDate()).toBe(8);
    expect(due.getHours()).toBe(10);
    expect(due.getMinutes()).toBe(0);
  });

  it('builds a custom local date and time', () => {
    const due = callbackReminderFromDateTime('2026-12-08', '10:30');
    expect(due).not.toBeNull();
    expect(due?.getFullYear()).toBe(2026);
    expect(due?.getMonth()).toBe(11);
    expect(due?.getDate()).toBe(8);
    expect(due?.getHours()).toBe(10);
    expect(due?.getMinutes()).toBe(30);
    expect(callbackReminderFromDateTime('bad', '10:30')).toBeNull();
  });

  it('resolves selection due for preset and custom', () => {
    const now = new Date('2026-12-07T12:00:00.000Z');
    expect(
      resolveCallbackReminderDue(
        { kind: 'preset', id: '30m' },
        now,
      )?.toISOString(),
    ).toBe('2026-12-07T12:30:00.000Z');

    const custom = new Date(2026, 11, 8, 14, 30).toISOString();
    expect(
      resolveCallbackReminderDue({
        kind: 'custom',
        dueAt: custom,
      })?.toISOString(),
    ).toBe(custom);
  });

  it('normalizes time picker values with a five-minute step', () => {
    expect(roundCallbackMinutes(14)).toBe(15);
    expect(roundCallbackMinutes(58)).toBe(0);
    expect(normalizeCallbackTime(9, 5)).toBe('09:05');
    expect(normalizeCallbackTime(24, 0)).toBeNull();

    const due = defaultCallbackCustomTime(new Date(2026, 11, 7, 18, 45, 0));
    expect(due).toBe('19:00');
    expect(defaultCallbackCustomTime(new Date(2026, 11, 7, 18, 58, 0))).toBe(
      '19:15',
    );
  });

  it('formats due labels, chips and titles for the feed', () => {
    const now = new Date();
    const later = new Date(now.getTime() + 15 * 60_000);
    expect(formatCallbackReminderDue(later)).toMatch(/^сегодня,/);
    expect(formatCallbackReminderChip(later)).toMatch(/^Сегодня,/);
    expect(callbackReminderTitle('Анна')).toBe('Перезвон: Анна');
    expect(callbackReminderTitle(null)).toBe('Перезвон: кандидат без имени');
  });
});

describe('callback reminder service', () => {
  it('creates a personal callback notification on mocks', async () => {
    const mock = createMockServices();
    const services = mock.services;
    await services.auth.login('client', 'demo');

    const dueAt = new Date(Date.now() + 15 * 60_000).toISOString();
    const created = await services.notifications.scheduleCallback({
      candidateId: 1,
      dueAt,
    });

    expect(created).toMatchObject({
      kind: 'ok',
      data: {
        kind: 'callback',
        candidateId: 1,
        dueAt,
        read: false,
      },
    });

    const list = await services.notifications.list();
    expect(list).toMatchObject({
      kind: 'ok',
      data: expect.arrayContaining([
        expect.objectContaining({
          kind: 'callback',
          candidateId: 1,
          ownerId: 'demo-client',
        }),
      ]),
    });
  });

  it('replaces an unread callback reminder for the same candidate', async () => {
    const mock = createMockServices();
    const services = mock.services;
    await services.auth.login('client', 'demo');

    const firstDue = new Date(Date.now() + 15 * 60_000).toISOString();
    const secondDue = new Date(Date.now() + 30 * 60_000).toISOString();

    await services.notifications.scheduleCallback({
      candidateId: 1,
      dueAt: firstDue,
    });
    await services.notifications.scheduleCallback({
      candidateId: 1,
      dueAt: secondDue,
    });

    const list = await services.notifications.list();
    if (list.kind !== 'ok') {
      throw new Error('list');
    }

    const callbacks = list.data.filter(
      (event) => event.kind === 'callback' && event.candidateId === 1,
    );
    expect(callbacks).toHaveLength(1);
    expect(callbacks[0]?.dueAt).toBe(secondDue);
  });

  it('keeps real API unavailable without inventing success', async () => {
    const services = createApiServices(
      async () => new Response('{}', { status: 200 }),
      () => [],
      () => {},
    );

    expect(
      await services.notifications.scheduleCallback({
        candidateId: 1,
        dueAt: new Date(Date.now() + 15 * 60_000).toISOString(),
      }),
    ).toMatchObject({
      kind: 'unavailable',
      capability: 'A22',
    });
  });
});
