import { it, expect } from 'vitest';
import { subscriptionsModel } from '@/features/subscriptions';
import {
    sourceAccess,
    subscriptionTiming,
    deniedSource,
} from '@/entities/subscription';

it('does not present missing active subscriptions as denied historical access', () => {
    const view = subscriptionsModel([], '2026-12-08T10:00:00Z');
    expect(view.state).toBe('ready');
    expect(view.cards.every((card) => card.actionKind === 'candidates')).toBe(
        true,
    );
    expect(
        view.cards.every(
            (card) => card.access === 'Доступ к сохранённой базе не указан',
        ),
    ).toBe(true);
});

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

it('blocks only known denied sources, preserving unknown API rights and historical access', () => {
    const subscriptions = [
        { source: 'work', state: 'none', endsAt: null, hasHistory: false },
        {
            source: 'robotaua',
            state: 'expired',
            endsAt: null,
            hasHistory: true,
        },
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
    expect(deniedSource([], 'all', '2026-12-04T09:00:00Z')).toBeUndefined();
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

it('uses the exclusive subscription deadline and preserves historical rights', () => {
    const s = {
        source: 'work',
        state: 'active',
        endsAt: '2026-12-09T21:59:59.999Z',
        hasHistory: true,
    } as const;
    expect(subscriptionTiming(s, '2026-12-09T21:59:59.999Z')).toMatchObject({
        days: 0,
        expired: true,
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
