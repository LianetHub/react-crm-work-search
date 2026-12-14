import { test, expect, vi } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import { mapCurrentUserProfile } from '../src/shared/api/auth-wire';
import { resumeStamp } from '../src/shared/lib';
import { resumeExample } from './support/contract-examples';
import { phoneMatches } from '../src/features/candidates/model/use-duplicates';
import { candidate } from '../src/shared/api/mappers';
import {
    accountLocation,
    accountsUrl,
} from '../src/features/accounts/model/accounts-location';
import { buildNotificationRows } from '../src/pages/notifications/model/notification-rows';

test('photo uses multipart with native boundary and clears with JSON', async () => {
    const requests: RequestInit[] = [];
    const api = createApiServices(async (_path, init) => {
        requests.push(init!);
        return Response.json(resumeExample);
    });
    const photo = new File(['photo'], 'one.webp', { type: 'image/webp' });
    expect(
        (await api.moderation.approve(12, '+380500000000', 'female', photo))
            .kind,
    ).toBe('ok');
    expect(requests[0].headers).toBeUndefined();
    const form = requests[0].body as FormData;
    expect(form.get('photo')).toBe(photo);
    expect(form.get('gender')).toBe('female');
    expect(
        (await api.moderation.edit(12, { age: 0, gender: null, photo: null }))
            .kind,
    ).toBe('ok');
    expect(JSON.parse(String(requests[1].body))).toEqual({
        age: 0,
        gender: null,
        photo: null,
    });
    await api.moderation.edit(12, {
        photo: new File(['x'], 'bad.gif', { type: 'image/gif' }),
    });
    await api.moderation.edit(12, { photo, age: null });
    expect(requests).toHaveLength(2);
});
test('purge requires one or two distinct sources and returns deleted from server', async () => {
    const transport = vi.fn(async (_url: string, _init?: RequestInit) =>
        Response.json({
            deleted: 3,
            source: ['work_ua'],
            created_from: null,
            created_until: '2026-12-13T10:00:00Z',
        }),
    );
    const api = createApiServices(transport);
    await api.moderation.purge([]);
    await api.moderation.purge(['work', 'work']);
    expect(transport).not.toHaveBeenCalled();
    expect(await api.moderation.purge(['work'])).toMatchObject({
        kind: 'ok',
        data: 3,
    });
    expect(transport).toHaveBeenCalledWith(
        '/api/v1/admin/resumes/purge/',
        expect.objectContaining({
            method: 'DELETE',
            body: JSON.stringify({ source: ['work_ua'] }),
        }),
    );
});
test('independent admin and client pages preserve every subscription, including exactly seven days', async () => {
    const now = Date.parse('2026-12-13T00:00:00Z');
    vi.spyOn(Date, 'now').mockReturnValue(now);
    const sub = {
        source: 'work_ua',
        starts_at: new Date(now).toISOString(),
        created_at: new Date(now).toISOString(),
    };
    const user = {
        id: 1,
        is_staff: false,
        username: 'test',
        active_subscriptions: [7, 8].map((days) => ({
            ...sub,
            id: days,
            ends_at: new Date(now + days * 86400000).toISOString(),
        })),
    };
    const page = {
        results: [user],
        count: 10,
        current_page: 2,
        total_pages: 3,
        page_size: 4,
        items_on_page: 1,
        next: null,
        previous: null,
    };
    const api = createApiServices(async (path) => {
        expect(path).toContain('admins_page=3');
        expect(path).toContain('users_page=2');
        return Response.json({
            users: page,
            admins: { ...page, current_page: 3 },
        });
    });
    const result = await api.accounts.list({
        page: 2,
        pageSize: 4,
        adminsPage: 3,
        usersPage: 2,
        role: 'client',
    });
    expect(result).toMatchObject({
        kind: 'ok',
        data: {
            page: 2,
            items: [
                { subscriptions: [{ state: 'expiring' }, { state: 'active' }] },
            ],
        },
    });
    expect(
        await api.accounts.list({
            page: 3,
            pageSize: 4,
            adminsPage: 3,
            usersPage: 2,
            role: 'admin',
        }),
    ).toMatchObject({
        kind: 'ok',
        data: { page: 3, items: [{ role: 'admin' }] },
    });
    const url = accountsUrl({ role: 'admin', page: 3, otherPage: 2 });
    expect(accountLocation(new URL(url, 'http://localhost').search)).toEqual({
        role: 'admin',
        page: 3,
        otherPage: 2,
    });
    expect(
        mapCurrentUserProfile({
            ...user,
            is_active: true,
            is_superuser: true,
            groups: [],
            user_permissions: [],
        }),
    ).toMatchObject({ canManageAccounts: true, role: 'admin' });
});
test('only phone links, unique and excluding current resume', () => {
    const link = (id: number) => ({ source: 'work_ua' as const, id });
    const row = candidate({
        ...resumeExample,
        id: 1,
        duplicates: {
            external_id: [link(7)],
            same_source_phone: [link(1), link(2), link(2)],
            other_source_phone: [{ id: 3, source: 'robota_ua' }],
        },
    });
    expect(phoneMatches(row)).toEqual([
        { id: 2, source: 'work' },
        { id: 3, source: 'robotaua' },
    ]);
});
test('notifications use the combined arrival count', () => {
    const rows = buildNotificationRows({
        calls: [],
        subscriptions: [],
        page: 1,
        now: '2026-12-13T10:00:00Z',
        counts: {
            asOf: '2026-12-13T10:00:00Z',
            sources: [
                {
                    source: 'work',
                    count: 1,
                    cities: [{ city: 'Київ', count: 1 }],
                },
            ],
        },
    });
    expect(rows[0].title).toContain('Новые кандидаты: 1');
    expect(rows[0].source).toContain('Київ');
});
test('today shows only the Kyiv publication date after the resume number', () => {
    expect(
        resumeStamp(
            {
                id: 12110,
                createdAt: '2026-12-10',
                visibleAt: '2026-12-13T23:30:00Z',
            },
            Date.parse('2026-12-14T09:00:00Z'),
        ),
    ).toBe('№ 12110 от 14.12.2026');
});
test.each([
    [1, '1 день назад'],
    [2, '2 дня назад'],
    [5, '5 дней назад'],
    [11, '11 дней назад'],
    [14, '14 дней назад'],
    [21, '21 день назад'],
] as const)('publication stamp %i days', (days, label) => {
    const now = Date.parse('2026-12-13T09:00:00Z');
    expect(
        resumeStamp(
            {
                id: 42,
                visibleAt: new Date(now - days * 86400000).toISOString(),
                createdAt: '2025-01-01',
            },
            now,
        ),
    ).toContain('(' + label + ')');
});
test('Kyiv midnight on daylight saving change', () => {
    expect(
        resumeStamp(
            { id: 9, createdAt: '2026-03-29T20:59:00Z' },
            Date.parse('2026-03-29T21:01:00Z'),
        ),
    ).toBe('№ 9 от 29.03.2026 (1 день назад)');
});
