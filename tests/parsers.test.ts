import { describe, expect, it, vi } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import { mapCurrentUserProfile } from '../src/shared/api/auth-wire';

describe('Parser permissions', () => {
    for (const is_active of [false, true]) {
        for (const is_superuser of [false, true]) {
            for (const is_staff of [false, true]) {
                it(`active=${is_active} superuser=${is_superuser} staff=${is_staff}`, () => {
                    const profile = mapCurrentUserProfile({
                        id: 1,
                        username: 'test',
                        groups: [],
                        user_permissions: [],
                        active_subscriptions: [],
                        is_active,
                        is_superuser,
                        is_staff,
                    });
                    expect(profile.canManageParsers).toBe(
                        is_active && is_superuser && is_staff,
                    );
                    expect(profile.canManageAccounts).toBe(
                        is_active && is_superuser,
                    );
                });
            }
        }
    }
});

it('leaves the default period to the API and distinguishes null from zero', async () => {
    const api = createApiServices(async (path) => {
        expect(path).toBe('/api/v1/admin/resumes/processing-statistics/');
        return Response.json({
            source: 'all',
            city_id: null,
            start_at: '2026-12-19T10:00:00Z',
            end_at: '2026-12-19T11:00:00Z',
            resume_count: 0,
            average_seconds: null,
        });
    }).parsers;
    expect(await api.processing()).toMatchObject({
        kind: 'ok',
        data: { resumeCount: 0, averageSeconds: null },
    });
});

it('rejects invalid date pairs, page sizes, identifiers and empty patches locally', async () => {
    const request = vi.fn();
    const api = createApiServices(request).parsers;
    const startAt = '2026-12-19T10:00:00';
    const results = await Promise.all([
        api.processing({ startAt }),
        api.errors({ endAt: startAt }),
        api.errors({ startAt, endAt: '2026-12-19T11:00:00+02:00' }),
        api.errors({ cityId: 0 }),
        api.accounts({ page: 1, pageSize: 101 }),
        api.instances({ page: 0, pageSize: 9 }),
        api.stop(0),
        api.updateAccount(1, { password: '' }),
        api.createAccount({ username: 'user', password: '' }),
    ]);
    for (const result of results) {
        expect(result).toMatchObject({ kind: 'error', code: 'validation' });
    }
    expect(request).not.toHaveBeenCalled();
});

it('serializes parser filters and preserves unknown IDs and source city names', async () => {
    const api = createApiServices(async (path) => {
        const url = new URL(path, 'https://example.test');
        expect(url.pathname).toBe('/api/v1/admin/parsers/error-statistics/');
        expect(Object.fromEntries(url.searchParams)).toEqual({
            city_id: '7',
            source: 'robota_ua',
            start_at: '2026-12-19T10:00:00',
            end_at: '2026-12-19T11:00:00Z',
            parser_type: 'resume',
            category: 'account_auth_error',
            account_username: 'Test+Bot@example.test',
        });
        return Response.json({
            start_at: '2026-12-19T10:00:00Z',
            end_at: '2026-12-19T11:00:00Z',
            count: 3,
            by_category: { account_auth_error: 3 },
            sources: [
                {
                    source: 'robota_ua',
                    count: 3,
                    by_category: { account_auth_error: 3 },
                    by_parser_type: { resume: 3 },
                    cities: [
                        {
                            city_id: null,
                            name: null,
                            source_city: 'Київ',
                            count: 3,
                            by_category: { account_auth_error: 3 },
                        },
                    ],
                    accounts: [
                        {
                            account_id: null,
                            by_category: { account_auth_error: 3 },
                            account_username: 'Test+Bot@example.test',
                            count: 3,
                        },
                    ],
                },
            ],
        });
    }).parsers;
    expect(
        await api.errors({
            source: 'robotaua',
            cityId: 7,
            startAt: '2026-12-19T10:00:00',
            endAt: '2026-12-19T11:00:00Z',
            parserType: 'resume',
            category: 'account_auth_error',
            accountUsername: ' Test+Bot@example.test ',
        }),
    ).toMatchObject({
        kind: 'ok',
        data: {
            count: 3,
            sources: [
                {
                    source: 'robotaua',
                    count: 3,
                    cities: [{ id: null, name: 'Київ' }],
                    accounts: [{ id: null, name: 'Test+Bot@example.test' }],
                },
            ],
        },
    });
});

it('maps all five states and stops by the record ID after a PID change', async () => {
    const statuses = [
        'starting',
        'running',
        'unresponsive',
        'stopped',
        'unknown',
    ];
    const api = createApiServices(async (path, init) => {
        if (init?.method === 'POST') {
            expect(JSON.parse(String(init.body))).toEqual({
                source: 'robota_ua',
                parser_type: 'resume',
            });
            return Response.json(
                {
                    id: 11,
                    pid: 75,
                    source: 'robota_ua',
                    parser_type: 'resume',
                    last_heartbeat_at: null,
                },
                { status: 201 },
            );
        }
        if (init?.method === 'DELETE') {
            expect(path).toBe('/api/v1/admin/parsers/instances/11/');
            return new Response(null, {
                status: 204,
                headers: { 'X-Request-ID': 'stop-id' },
            });
        }
        expect(path).toBe(
            '/api/v1/admin/parsers/instances/?page=1&page_size=9',
        );
        const results = statuses.map((status, i) => ({
            id: 11 + i,
            pid: i === 4 ? null : 76 + i,
            status,
            parser_type: 'resume',
            source: 'robota_ua',
            started_at: i === 4 ? null : '2026-12-19T11:35:10Z',
            last_heartbeat_at: null,
        }));
        return Response.json({
            count: 5,
            current_page: 1,
            total_pages: 1,
            items_on_page: 5,
            page_size: 9,
            results,
        });
    }).parsers;
    expect(
        await api.start({ source: 'robotaua', parserType: 'resume' }),
    ).toMatchObject({ kind: 'ok', data: { id: 11, pid: 75 } });
    const page = await api.instances({ page: 1, pageSize: 9 });
    expect(
        page.kind === 'ok' && page.data.items.map((item) => item.status),
    ).toEqual(statuses);
    expect(await api.stop(11)).toMatchObject({
        kind: 'ok',
        status: 204,
        requestId: 'stop-id',
        data: undefined,
    });
});

it.each([400, 401, 403, 404, 409, 503])(
    'preserves HTTP %i with diagnostics',
    async (status) => {
        const api = createApiServices(async () =>
            Response.json(
                { detail: 'Ошибка', username: ['Занят'] },
                { status, headers: { 'X-Request-ID': 'trace-id' } },
            ),
        ).parsers;
        expect(await api.stop(44)).toMatchObject({
            kind: 'error',
            status,
            message: 'Ошибка',
            requestId: 'trace-id',
            fields: { username: 'Занят' },
        });
    },
);

it('loads the whole error-filter directory and can patch only a password', async () => {
    const account = { id: 1, username: 'one', authorized_at: null };
    const api = createApiServices(async (path, init) => {
        if (init?.method === 'PATCH') {
            expect(path).toBe('/api/v1/admin/parsers/robota-accounts/1/');
            expect(JSON.parse(String(init.body))).toEqual({
                password: 'fixture',
            });
            return Response.json(account);
        }
        const current = Number(
            new URL(path, 'https://example.test').searchParams.get('page'),
        );
        const item =
            current === 1 ? account : { ...account, id: 2, username: 'two' };
        return Response.json({
            count: 2,
            current_page: current,
            total_pages: 2,
            page_size: 1,
            items_on_page: 1,
            results: [item],
        });
    }).parsers;
    expect(await api.accountOptions()).toEqual({
        kind: 'ok',
        data: [
            { id: 1, username: 'one' },
            { id: 2, username: 'two' },
        ],
    });
    expect(await api.updateAccount(1, { password: 'fixture' })).toMatchObject({
        kind: 'ok',
        data: { id: 1, username: 'one', authorizedAt: null },
    });
});
