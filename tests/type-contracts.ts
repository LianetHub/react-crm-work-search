import type {
    Operations,
    TokenRefresh,
    CurrentUser,
} from '../src/shared/api/generated/dto';
import type { WireClient } from '../src/shared/api/wire';

// These compile-time tests catch request/response projection and operation typing regressions.
export function checkWireTypes(wire: WireClient) {
    void wire('token_refresh_create', { body: { refresh: 'test-token' } });
    void wire('admin_cities_create', {
        body: {
            name: 'Test city',
            work_ua_enabled: false,
            work_ua_age_from: null,
        },
    });
    void wire('client_resumes_status_partial_update', {
        path: { id: 1 },
        body: { status: null },
    });
    void wire('token_refresh_create', {
        // @ts-expect-error readonly access is not a request field
        body: { refresh: 'test', access: 'test' },
    });
    // @ts-expect-error name is required when creating a city
    void wire('admin_cities_create', { body: { work_ua_enabled: false } });
    void wire('client_resumes_status_partial_update', {
        path: { id: 1 },
        // @ts-expect-error an unsupported status cannot reach the client
        body: { status: 'invented' },
    });
    // @ts-expect-error admin queue has no source filter
    void wire('admin_resumes_list', { query: { source: 'work_ua' } });
    // @ts-expect-error IDs use integer wire values, not strings
    void wire('admin_cities_retrieve', { path: { id: '1' } });
    void wire('admin_resumes_trash_create', {
        path: { id: 1 },
        // @ts-expect-error trash has no body or rejection comment
        body: { comment: 'test' },
    });
}

export function checkResponseTypes(response: TokenRefresh, user: CurrentUser) {
    const access: string = response.access;
    const subscriptions = user.active_subscriptions;
    // @ts-expect-error writeOnly refresh is not required or exposed in the response
    const secret = response.refresh;
    return { access, subscriptions, secret };
}

export type DeleteResponse =
    Operations['admin_resumes_destroy']['responses']['204'];
export const noContent: DeleteResponse = undefined;
