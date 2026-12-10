import { expect, test } from 'vitest';
import { buildNotificationRows } from '../src/pages/notifications/model/notification-rows';
import type {
    Notification,
    NewCounts,
    Subscription,
} from '../src/shared/api/contracts';

const now = '2026-12-10T10:00:00Z';
const calls: Notification[] = [
    {
        id: '12',
        candidateId: 12,
        kind: 'callback',
        title: 'Олена',
        body: 'Менеджер',
        createdAt: now,
        dueAt: now,
        read: false,
    },
];
const counts: NewCounts = {
    asOf: now,
    sources: [
        { source: 'work', count: 2, cities: [] },
        { source: 'robotaua', count: 0, cities: [] },
    ],
};
const subscriptions: Subscription[] = [
    {
        source: 'work',
        state: 'active',
        endsAt: '2026-12-17T20:00:00Z',
        hasHistory: null,
    },
];

test('one list includes new candidates, subscription expiry and calls with distinct actions', () => {
    const rows = buildNotificationRows({
        calls,
        counts,
        subscriptions,
        page: 1,
        now,
    });
    expect(rows.map((row) => row.id)).toEqual([
        'incoming:work',
        'subscription:work',
        '12',
    ]);
    expect(rows[0].title).toBe('Новые кандидаты: 2');
    expect(rows[0].time).toBe('Не прочитано');
    expect(rows[1].title).toBe('Подписка скоро закончится');
    expect(rows[2].title).toContain('Олена');
});

test('general notices remain visible without any calls', () => {
    expect(
        buildNotificationRows({
            calls: [],
            counts,
            subscriptions,
            page: 1,
            now,
        }),
    ).toHaveLength(2);
});

test('general notices do not repeat across server call pages or include zero counts', () => {
    expect(
        buildNotificationRows({
            calls,
            counts,
            subscriptions,
            page: 2,
            now,
        }).map((row) => row.id),
    ).toEqual(['12']);
    expect(
        buildNotificationRows({
            calls: [],
            counts: { ...counts, sources: [] },
            subscriptions: [],
            page: 1,
            now,
        }),
    ).toEqual([]);
});
