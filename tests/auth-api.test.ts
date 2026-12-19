import assert from 'node:assert/strict';
import { afterEach, beforeEach, test, vi } from 'vitest';
import {
    apiFetch,
    clearRefreshToken,
    readRefreshToken,
    setAccessToken,
    writeRefreshToken,
} from '../src/shared/api/client.ts';
import { createApiServices } from '../src/shared/api/services.ts';
import {
    mapActiveSubscriptions,
    mapCurrentUserProfile,
    mapCurrentUserRole,
    type CurrentUser,
} from '../src/shared/api/auth-wire.ts';

beforeEach(() => {
    const items = new Map<string, string>();
    vi.stubGlobal('localStorage', {
        getItem: (key: string) => items.get(key) ?? null,
        setItem: (key: string, value: string) => items.set(key, value),
        removeItem: (key: string) => items.delete(key),
    });
});

test('parser calls and token refresh stay on the frontend origin', async () => {
    const paths: string[] = [];
    setAccessToken('expired');
    writeRefreshToken('fixture');
    vi.stubGlobal('fetch', async (path: string, init?: RequestInit) => {
        paths.push(path);
        if (path === '/api/v1/token/refresh/') {
            return Response.json({ access: 'fresh' });
        }
        const token = new Headers(init?.headers).get('Authorization');
        return new Response(null, {
            status: token === 'Bearer fresh' ? 200 : 401,
        });
    });
    const path = '/api/v1/admin/parsers/instances/?page=1&page_size=9';
    const result = await apiFetch(path);
    assert.equal(result.status, 200);
    assert.deepEqual(paths, [path, '/api/v1/token/refresh/', path]);
});

test('a login response arriving after logout cannot restore token storage', async () => {
    let resolve!: (response: Response) => void;
    const pending = new Promise<Response>((done) => {
        resolve = done;
    });
    const api = createApiServices(
        async (path) =>
            path.endsWith('/token/') ? pending : Response.json(sampleUser()),
        () => {
            setAccessToken(null);
            clearRefreshToken();
        },
    );
    const login = api.auth.login('test', 'test');
    await api.auth.logout();
    resolve(Response.json({ access: 'late-access', refresh: 'late-refresh' }));
    await login;
    assert.equal(readRefreshToken(), null);
});

test('a stale restore cannot clear credentials from a newer login', async () => {
    let resolve!: (response: Response) => void;
    const pending = new Promise<Response>((done) => {
        resolve = done;
    });
    writeRefreshToken('old-refresh');
    vi.stubGlobal('fetch', () => pending);
    const api = createApiServices(async () => Response.json(sampleUser()));
    const restore = api.auth.restore();
    setAccessToken('new-access');
    writeRefreshToken('new-refresh');
    resolve(Response.json({ access: 'old-access' }));
    await restore;
    assert.equal(readRefreshToken(), 'new-refresh');
});

afterEach(() => {
    setAccessToken(null);
    clearRefreshToken();
    vi.unstubAllGlobals();
});

const sampleUser = (overrides: Partial<CurrentUser> = {}): CurrentUser => ({
    id: 2,
    username: 'demo_user',
    first_name: 'Тест',
    last_name: 'Користувач',
    email: 'user@example.invalid',
    is_active: true,
    is_staff: false,
    is_superuser: false,
    date_joined: '2026-12-07T00:00:00Z',
    last_login: null,
    groups: [],
    user_permissions: [],
    active_subscriptions: [],
    ...overrides,
});

test('maps CurrentUser to product Profile with temporary staff role rule', () => {
    assert.deepEqual(mapCurrentUserProfile(sampleUser()), {
        id: '2',
        username: 'demo_user',
        displayName: 'Тест Користувач',
        role: 'client',
        canManageAccounts: false,
        canManageParsers: false,
    });
    assert.equal(
        mapCurrentUserRole(sampleUser({ is_staff: true, is_superuser: false })),
        'admin',
    );
    assert.equal(
        mapCurrentUserRole(sampleUser({ is_staff: false, is_superuser: true })),
        'admin',
    );
    assert.equal(
        mapCurrentUserProfile(
            sampleUser({ first_name: '', last_name: '', username: 'solo' }),
        ).displayName,
        'solo',
    );
});

test('api auth.login stores tokens and returns mapped profile', async () => {
    const calls: string[] = [];
    const api = createApiServices(async (path, init) => {
        calls.push(`${init?.method ?? 'GET'} ${path}`);
        if (path === '/api/v1/token/' && init?.method === 'POST') {
            return Response.json({
                access: 'access-token',
                refresh: 'refresh-token',
            });
        }
        if (path === '/api/v1/users/me/') {
            return Response.json(
                sampleUser({
                    id: 1,
                    is_staff: true,
                    is_superuser: true,
                    username: 'demo_admin',
                    first_name: 'Тест',
                    last_name: 'Адміністратор',
                }),
            );
        }
        throw new Error(`Unexpected ${path}`);
    });

    const result = await api.auth.login('demo_admin', 'secret');
    assert.equal(result.kind, 'ok');
    if (result.kind === 'ok') {
        assert.deepEqual(result.data, {
            id: '1',
            username: 'demo_admin',
            displayName: 'Тест Адміністратор',
            role: 'admin',
            canManageAccounts: true,
            canManageParsers: true,
        });
    }
    assert.equal(readRefreshToken(), 'refresh-token');
    assert.deepEqual(calls, ['POST /api/v1/token/', 'GET /api/v1/users/me/']);
});

test('api auth.login clears tokens when profile fails after token', async () => {
    const api = createApiServices(async (path, init) => {
        if (path === '/api/v1/token/' && init?.method === 'POST') {
            return Response.json({
                access: 'access-token',
                refresh: 'refresh-token',
            });
        }
        return Response.json(
            { detail: 'Учетные данные не были предоставлены.' },
            { status: 401 },
        );
    });

    const result = await api.auth.login('demo_user', 'secret');
    assert.equal(result.kind, 'error');
    assert.equal(readRefreshToken(), null);
});

test('api auth.restore returns null without refresh token and does not call transport', async () => {
    const api = createApiServices(async () => {
        throw new Error('Must not call transport');
    });
    assert.deepEqual(await api.auth.restore(), { kind: 'ok', data: null });
});

test('api auth.profile maps CurrentUser from transport', async () => {
    const api = createApiServices(async (path) => {
        assert.equal(path, '/api/v1/users/me/');
        return Response.json(sampleUser());
    });
    const result = await api.auth.profile();
    assert.equal(result.kind, 'ok');
    if (result.kind === 'ok') {
        assert.equal(result.data.role, 'client');
        assert.equal(result.data.displayName, 'Тест Користувач');
    }
});

test('maps active_subscriptions without inventing hasHistory', () => {
    assert.deepEqual(
        mapActiveSubscriptions(
            [
                {
                    id: 1,
                    source: 'work_ua',
                    starts_at: '2025-01-01T00:00:00Z',
                    ends_at: '2027-01-01T00:00:00Z',
                    created_at: '2026-01-01T00:00:00Z',
                },
                {
                    id: 2,
                    source: 'robota_ua',
                    starts_at: '2025-01-01T00:00:00Z',
                    ends_at: '2020-01-01T00:00:00Z',
                    created_at: '2026-01-01T00:00:00Z',
                },
            ],
            '2026-12-07T12:00:00Z',
        ),
        [
            {
                source: 'work',
                state: 'active',
                endsAt: '2027-01-01T00:00:00Z',
                hasHistory: null,
            },
            {
                source: 'robotaua',
                state: 'expired',
                endsAt: '2020-01-01T00:00:00Z',
                hasHistory: null,
            },
        ],
    );
});

test('api subscriptions.list reads active_subscriptions from me', async () => {
    const calls: string[] = [];
    const api = createApiServices(async (path) => {
        calls.push(path);
        assert.equal(path, '/api/v1/users/me/');
        return Response.json(
            sampleUser({
                active_subscriptions: [
                    {
                        id: 9,
                        source: 'robota_ua',
                        starts_at: '2025-12-07T00:00:00Z',
                        ends_at: '2027-12-07T00:00:00Z',
                        created_at: '2026-12-07T00:00:00Z',
                    },
                ],
            }),
        );
    });

    const result = await api.subscriptions.list();
    assert.equal(result.kind, 'ok');
    if (result.kind === 'ok') {
        assert.deepEqual(result.data, [
            {
                source: 'robotaua',
                state: 'active',
                endsAt: '2027-12-07T00:00:00Z',
                hasHistory: null,
            },
        ]);
    }
    assert.deepEqual(calls, ['/api/v1/users/me/']);
});
