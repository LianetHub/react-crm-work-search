import { DEMO_CANDIDATE_COUNT } from '../src/shared/mocks/seed';
import { describe, it, expect } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import {
  sourceAccess,
  subscriptionTiming,
  deniedSource,
} from '@/entities/subscription';
describe('subscription access preserves delivered candidates', () => {
  it('distinguishes active, history and unavailable sources', () => {
    expect(
      sourceAccess({
        source: 'work',
        state: 'active',
        endsAt: null,
        hasHistory: false,
      }),
    ).toBe('active');
    expect(
      sourceAccess({
        source: 'work',
        state: 'expiring',
        endsAt: null,
        hasHistory: true,
      }),
    ).toBe('active');
    expect(
      sourceAccess({
        source: 'work',
        state: 'expired',
        endsAt: null,
        hasHistory: true,
      }),
    ).toBe('history');
    expect(
      sourceAccess({
        source: 'work',
        state: 'none',
        endsAt: null,
        hasHistory: false,
      }),
    ).toBe('none');
    expect(sourceAccess(undefined)).toBe('unknown');
  });
  it('keeps the delivered base and private notes after expiry, but excludes later deliveries', async () => {
    const mock = createMockServices(),
      s = mock.services;
    await s.auth.login('client', 'demo');
    await s.candidates.setNote(1, 'Сохранённая заметка');
    await s.candidates.setStatus(1, 'approved');
    const original = await s.candidates.detail(1);
    if (original.kind !== 'ok') throw Error('fixture');
    mock.setSubscriptions([
      {
        source: 'work',
        state: 'expired',
        endsAt: '2026-12-03T09:00:00.000Z',
        hasHistory: true,
      },
      { source: 'robotaua', state: 'none', endsAt: null, hasHistory: false },
    ]);
    mock.addCandidate({
      ...original.data,
      id: 99,
      externalId: 'late-99',
      visibleAt: '2026-12-05T10:00:00.000Z',
    });
    expect(await s.candidates.detail(1)).toMatchObject({ kind: 'ok' });
    expect(await s.candidates.note(1)).toEqual({
      kind: 'ok',
      data: 'Сохранённая заметка',
    });
    expect(await s.candidates.status(1)).toEqual({
      kind: 'ok',
      data: 'approved',
    });
    expect(await s.candidates.detail(99)).toMatchObject({
      kind: 'error',
      status: 403,
    });
    expect(await s.candidates.setNote(99, 'Чужая база')).toMatchObject({
      kind: 'error',
      status: 403,
    });
    expect(await s.candidates.list({ page: 1, pageSize: 100 })).toMatchObject({
      kind: 'ok',
      data: { count: DEMO_CANDIDATE_COUNT / 2 },
    });
    expect(await s.candidates.detail(2)).toMatchObject({
      kind: 'error',
      status: 403,
    });
    mock.setSubscriptions([
      {
        source: 'work',
        state: 'active',
        endsAt: '2027-01-04T09:00:00.000Z',
        hasHistory: true,
      },
    ]);
    expect(await s.candidates.detail(99)).toMatchObject({ kind: 'ok' });
    expect(await s.candidates.note(1)).toEqual({
      kind: 'ok',
      data: 'Сохранённая заметка',
    });
  });
});
describe('D30 calendar deadlines in Kyiv', () => {
  it('blocks only known denied sources, preserving unknown API rights and historical access', () => {
    const subscriptions = [
      { source: 'work', state: 'none', endsAt: null, hasHistory: false },
      { source: 'robotaua', state: 'expired', endsAt: null, hasHistory: true },
    ] as const;
    expect(deniedSource(subscriptions, 'work', '2026-12-04T09:00:00Z')).toBe(
      'work',
    );
    expect(
      deniedSource(subscriptions, 'all', '2026-12-04T09:00:00Z'),
    ).toBeUndefined();
    expect(
      deniedSource(subscriptions, 'robotaua', '2026-12-04T09:00:00Z'),
    ).toBeUndefined();
    expect(
      deniedSource(undefined, 'work', '2026-12-04T09:00:00Z'),
    ).toBeUndefined();
    expect(deniedSource([], 'all', '2026-12-04T09:00:00Z')).toBe('all');
  });
  it('warns seven calendar days ahead across DST, not seven 24-hour periods', () => {
    const s = {
      source: 'work',
      state: 'active',
      endsAt: '2026-03-29T20:59:59.999Z',
      hasHistory: true,
    } as const;
    expect(subscriptionTiming(s, '2026-03-22T21:59:59.000Z')).toMatchObject({
      days: 7,
      expiring: true,
      expired: false,
    });
    expect(subscriptionTiming(s, '2026-03-21T21:59:59.000Z').expiring).toBe(
      false,
    );
  });
  it('keeps the entire final day, then preserves only delivered history', () => {
    const s = {
      source: 'work',
      state: 'active',
      endsAt: '2026-12-09T21:59:59.999Z',
      hasHistory: true,
    } as const;
    expect(subscriptionTiming(s, '2026-12-09T21:59:59.999Z')).toMatchObject({
      days: 0,
      expired: false,
    });
    expect(sourceAccess(s, '2026-12-09T22:00:00.000Z')).toBe('history');
    expect(
      sourceAccess({ ...s, hasHistory: false }, '2026-12-09T22:00:00.000Z'),
    ).toBe('none');
    expect(
      subscriptionTiming({ ...s, state: 'expired' }, '2026-12-01T10:00:00Z')
        .expired,
    ).toBe(true);
  });
  it('never invents a date or duration when the service has none', () => {
    expect(
      subscriptionTiming(
        { source: 'work', state: 'active', endsAt: null, hasHistory: true },
        '2026-12-04T09:00:00Z',
      ),
    ).toMatchObject({ date: '', days: null, expiring: false });
  });
  it('expires the mock at the service deadline, retaining notes but rejecting late arrivals', async () => {
    const mock = createMockServices(),
      s = mock.services;
    await s.auth.login('client', 'demo');
    mock.setSubscriptions([
      {
        source: 'work',
        state: 'active',
        endsAt: '2026-12-04T21:59:59.999Z',
        hasHistory: true,
      },
    ]);
    const original = await s.candidates.detail(1);
    if (original.kind !== 'ok') throw Error('fixture');
    await s.candidates.setNote(1, 'До окончания');
    mock.setNow('2026-12-04T22:00:00.000Z');
    mock.addCandidate({ ...original.data, id: 99, externalId: 'late99' });
    expect(await s.subscriptions.list()).toMatchObject({
      kind: 'ok',
      data: [{ state: 'expired' }],
    });
    expect(await s.candidates.note(1)).toMatchObject({
      kind: 'ok',
      data: 'До окончания',
    });
    expect(await s.candidates.setNote(1, 'После окончания')).toMatchObject({
      kind: 'ok',
    });
    expect(await s.candidates.detail(99)).toMatchObject({
      kind: 'error',
      status: 403,
    });
    expect(await s.notifications.counts()).toMatchObject({
      kind: 'ok',
      data: {
        sources: [
          { source: 'work', count: 0 },
          { source: 'robotaua', count: 0 },
        ],
      },
    });
  });
});
