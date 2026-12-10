import { beforeEach, afterEach, expect, it, vi } from 'vitest';

const deferred = <T>() => {
    let resolve!: (value: T) => void;
    const promise = new Promise<T>((r) => {
        resolve = r;
    });
    return { promise, resolve };
};
beforeEach(() => {
    vi.resetModules();
    const items = new Map([['crm-refresh', 'refresh-old']]);
    vi.stubGlobal('localStorage', {
        getItem: (k: string) => items.get(k) ?? null,
        setItem: (k: string, v: string) => items.set(k, v),
        removeItem: (k: string) => items.delete(k),
    });
});
afterEach(() => vi.unstubAllGlobals());

it('coalesces overlapping 401 refreshes and retries each request once', async () => {
    const client = await import('../src/shared/api/client');
    client.setAccessToken('expired');
    const refreshed = deferred<Response>();
    let refreshCount = 0;
    let initial = 0;
    vi.stubGlobal(
        'fetch',
        vi.fn(async (url: string, init: RequestInit) => {
            if (url.endsWith('/token/refresh/')) {
                refreshCount++;
                return refreshed.promise;
            }
            if (
                new Headers(init.headers).get('Authorization') ===
                'Bearer renewed'
            )
                return new Response('{}');
            initial++;
            return new Response(null, { status: 401 });
        }),
    );
    const first = client.apiFetch('/api/v1/client/resumes/');
    const second = client.apiFetch('/api/v1/client/resumes/counts/');
    await vi.waitFor(() => expect(initial).toBe(2));
    expect(refreshCount).toBe(1);
    refreshed.resolve(Response.json({ access: 'renewed' }));
    expect((await Promise.all([first, second])).map((r) => r.status)).toEqual([
        200, 200,
    ]);
    expect(refreshCount).toBe(1);
});

it('does not refresh again when a late 401 belongs to the superseded token', async () => {
    const client = await import('../src/shared/api/client');
    client.setAccessToken('expired');
    const late = deferred<Response>();
    let refreshCount = 0;
    vi.stubGlobal(
        'fetch',
        vi.fn(async (url: string, init: RequestInit) => {
            if (url.endsWith('/token/refresh/')) {
                refreshCount++;
                return Response.json({ access: 'renewed' });
            }
            if (
                new Headers(init.headers).get('Authorization') ===
                'Bearer renewed'
            )
                return new Response('{}');
            return url.endsWith('/slow/')
                ? late.promise
                : new Response(null, { status: 401 });
        }),
    );
    const slow = client.apiFetch('/slow/');
    expect((await client.apiFetch('/fast/')).status).toBe(200);
    late.resolve(new Response(null, { status: 401 }));
    expect((await slow).status).toBe(200);
    expect(refreshCount).toBe(1);
});

it('final 401 clears tokens and notifies once for concurrent failures', async () => {
    const client = await import('../src/shared/api/client');
    client.setAccessToken('expired');
    const lost = vi.fn();
    client.setSessionLostHandler(lost);
    let refreshCount = 0;
    vi.stubGlobal(
        'fetch',
        vi.fn(async (url: string) => {
            if (url.endsWith('/token/refresh/')) {
                refreshCount++;
                return Response.json({ access: 'renewed' });
            }
            return new Response(null, { status: 401 });
        }),
    );
    expect(
        (
            await Promise.all([
                client.apiFetch('/one/'),
                client.apiFetch('/two/'),
            ])
        ).map((r) => r.status),
    ).toEqual([401, 401]);
    expect(refreshCount).toBe(1);
    expect(lost).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem('crm-refresh')).toBeNull();
});

it('logout while refresh is pending cannot restore the old session', async () => {
    const client = await import('../src/shared/api/client');
    client.setAccessToken('expired');
    const refreshed = deferred<Response>();
    let protectedCalls = 0;
    vi.stubGlobal(
        'fetch',
        vi.fn(async (url: string) => {
            if (url.endsWith('/token/refresh/')) return refreshed.promise;
            protectedCalls++;
            return new Response(null, { status: 401 });
        }),
    );
    const task = client.apiFetch('/one/');
    await vi.waitFor(() => expect(protectedCalls).toBe(1));
    client.setAccessToken(null);
    client.clearRefreshToken();
    refreshed.resolve(Response.json({ access: 'stale' }));
    await task;
    expect(protectedCalls).toBe(1);
    expect(localStorage.getItem('crm-refresh')).toBeNull();
});
