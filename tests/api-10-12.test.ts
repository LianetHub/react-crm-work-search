import { expect, test } from 'vitest';
import { createApiServices, type Transport } from '../src/shared/api/services';
import spec from '../scripts/contracts/openapi.json';
import { mapCurrentUserProfile } from '../src/shared/api/auth-wire';
import { resolveRoute } from '../src/app/route-map';

const resume = Object.values(
    spec.paths['/api/v1/admin/resumes/{id}/'].get.responses['200'].content[
        'application/json'
    ].examples,
)[0].value;
const clientResume = Object.values(
    spec.paths['/api/v1/client/resumes/{id}/'].get.responses['200'].content[
        'application/json'
    ].examples,
)[0].value;

function harness(response: unknown, status = 200) {
    const requests: { path: string; init?: RequestInit }[] = [];
    const transport: Transport = async (path, init) => {
        requests.push({ path, init });
        return status === 204
            ? new Response(null, { status })
            : Response.json(response, { status });
    };
    return { services: createApiServices(transport), requests };
}

test('client detail preserves embedded personal data without requiring list cache', async () => {
    const { services, requests } = harness(clientResume);
    const result = await services.candidates.detail(12);
    expect(requests[0].path).toBe('/api/v1/client/resumes/12/');
    expect(result).toMatchObject({
        kind: 'ok',
        data: {
            personal: clientResume.note
                ? {
                      comment: clientResume.note.comment,
                      callAt: clientResume.note.call_at,
                  }
                : null,
        },
    });
});

test('skip deletes while reject marks trash without an invented comment', async () => {
    const skip = harness(null, 204);
    expect((await skip.services.moderation.skip(12)).kind).toBe('ok');
    expect(skip.requests[0]).toMatchObject({
        path: '/api/v1/admin/resumes/12/',
        init: { method: 'DELETE' },
    });
    const reject = harness({ ...resume, is_trash: true });
    expect((await reject.services.moderation.reject(12)).kind).toBe('ok');
    expect(reject.requests[0]).toMatchObject({
        path: '/api/v1/admin/resumes/12/trash/',
        init: { method: 'POST' },
    });
    expect(reject.requests[0].init?.body).toBeUndefined();
});

test('clearing note calls DELETE and does not write status or call', async () => {
    const { services, requests } = harness(null, 204);
    expect(await services.candidates.setNote(12, '')).toMatchObject({
        kind: 'ok',
        data: '',
    });
    expect(requests).toHaveLength(1);
    expect(requests[0]).toMatchObject({
        path: '/api/v1/client/resumes/12/note/',
        init: { method: 'DELETE' },
    });
});

test('an inaccessible note is not reported as successfully cleared', async () => {
    const { services } = harness({ detail: 'Not found' }, 404);
    expect(await services.candidates.setNote(12, '')).toMatchObject({
        kind: 'error',
        status: 404,
    });
});

test.each(['2026-12-20T10:00:00Z', null])(
    'schedule/cancel call uses call_at %s without changing status',
    async (dueAt) => {
        const { services, requests } = harness({
            call_at: dueAt,
            call_reminder_read: false,
        });
        expect(
            await services.notifications.scheduleCallback({
                candidateId: 12,
                dueAt,
            }),
        ).toMatchObject({ kind: 'ok', data: { dueAt, read: false } });
        expect(requests).toHaveLength(1);
        expect(requests[0]).toMatchObject({
            path: '/api/v1/client/resumes/12/call/',
            init: { method: 'PUT', body: JSON.stringify({ call_at: dueAt }) },
        });
    },
);

test('call read uses resume ID and sends no body', async () => {
    const { services, requests } = harness({
        call_at: '2026-12-20T10:00:00Z',
        call_reminder_read: true,
    });
    expect((await services.notifications.markRead('12')).kind).toBe('ok');
    expect(requests[0]).toMatchObject({
        path: '/api/v1/client/resumes/12/call-reminder/read/',
        init: { method: 'POST' },
    });
    expect(requests[0].init?.body).toBeUndefined();
});

test('active city groups page independently and merge only equal internal IDs', async () => {
    const paths: string[] = [];
    const services = createApiServices(async (path) => {
        paths.push(path);
        const page = paths.length;
        function group(current: number, total: number) {
            return {
                count: total,
                total_pages: total,
                current_page: current,
                page_size: 100,
                items_on_page: 1,
                next:
                    current < total
                        ? 'https://example.test/api/v1/cities/?work_ua_page=2'
                        : null,
                previous: null,
                results: [
                    {
                        id: current,
                        name: current === 1 ? 'Київ' : 'Львів',
                        source_id: '',
                    },
                ],
            };
        }
        return Response.json({
            work_ua: group(page, 2),
            robota_ua: group(1, 1),
        });
    });
    expect(await services.cities.active()).toMatchObject({
        kind: 'ok',
        data: [
            { id: 1, label: 'Київ', sources: ['work', 'robotaua'] },
            { id: 2, label: 'Львів', sources: ['work'] },
        ],
    });
    expect(paths).toHaveLength(2);
    expect(paths[0]).toContain('/api/v1/cities/?');
    expect(paths[1]).toContain('work_ua_page=2');
    expect(paths[1]).toContain('robota_ua_page=1');
});
test('queue filter repeats city IDs and PATCH changes only the search city', async () => {
    const { services, requests } = harness(resume);
    await services.moderation.list({
        page: 1,
        pageSize: 5,
        cityIds: [12, 13],
        accepted: true,
        filled: true,
    });
    expect(requests[0].path).toContain('city_id=12&city_id=13');
    await services.moderation.edit(12, { searchCityId: 13 });
    expect(JSON.parse(String(requests[1].init?.body))).toEqual({
        search_city_id: 13,
    });
});
test('password endpoint accepts 204 without JSON', async () => {
    const { services, requests } = harness(null, 204);
    expect(
        (await services.accounts.password(12, 'Example-New-Password-932!'))
            .kind,
    ).toBe('ok');
    expect(requests[0].path).toBe('/api/v1/admin/users/12/password/');
});

test('account editing omits unsupported and security privilege fields', async () => {
    const managed = Object.values(
        spec.paths['/api/v1/admin/users/{id}/'].patch.responses['200'].content[
            'application/json'
        ].examples,
    )[0].value;
    const { services, requests } = harness(managed);
    expect(
        (
            await services.accounts.update(12, {
                username: 'reader',
                email: '',
                role: 'client',
            })
        ).kind,
    ).toBe('ok');
    expect(JSON.parse(String(requests[0].init?.body))).toEqual({
        username: 'reader',
        email: '',
        is_staff: false,
    });
});

test('management capability fails closed when flags are absent or staff-only', () => {
    const base = {
        id: 1,
        username: 'staff',
        groups: [],
        user_permissions: [],
        active_subscriptions: [],
    };
    expect(mapCurrentUserProfile(base).canManageAccounts).toBe(false);
    expect(
        mapCurrentUserProfile({ ...base, is_active: true, is_staff: true })
            .canManageAccounts,
    ).toBe(false);
    expect(
        mapCurrentUserProfile({
            ...base,
            is_active: true,
            is_staff: true,
            is_superuser: true,
        }).canManageAccounts,
    ).toBe(true);
});

test('email-only account patch cannot overwrite username or staff permissions', async () => {
    const { services, requests } = harness({
        id: 2,
        username: 'staff',
        email: 'new@example.com',
        is_staff: false,
        date_joined: '2026-12-10T10:00:00Z',
        last_login: null,
    });
    await services.accounts.update(2, { email: 'new@example.com' });
    expect(JSON.parse(String(requests[0].init?.body))).toEqual({
        email: 'new@example.com',
    });
});

test('old Telegram settings redirect and account detail is staff-only', () => {
    expect(resolveRoute('/admin/settings/telegram', 'admin')).toEqual({
        kind: 'redirect',
        to: '/admin/resumes',
    });
    expect(resolveRoute('/admin/accounts/12', 'admin')).toEqual({
        kind: 'page',
        page: 'account-detail',
        id: 12,
    });
    expect(resolveRoute('/admin/accounts/12', 'client')).toEqual({
        kind: 'error',
        code: 403,
    });
});
