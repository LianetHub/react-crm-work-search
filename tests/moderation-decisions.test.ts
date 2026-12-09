import { it, expect } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
const query = { source: 'all', status: 'pending' } as const;

it('keeps review and skip unavailable; approve and reject call live paths', async () => {
    const resume = {
        id: 101,
        source: 'work_ua',
        external_id: 'ext-101',
        full_name: 'Demo',
        job_title: 'Role',
        age: null,
        photo_url: null,
        phone: '+380501112233',
        residence_city: null,
        work_locations: null,
        work_experience: null,
        education: null,
        is_trash: false,
        created_at: '2026-12-07T00:00:00Z',
        filled_at: null,
        bumped_at: null,
        claimed_at: null,
        accepted_at: '2026-12-07T00:00:00Z',
    };
    const calls: string[] = [];
    const api = createApiServices(async (path, init) => {
        calls.push(`${init?.method ?? 'GET'} ${path}`);
        if (path.endsWith('/approve/') && init?.method === 'POST') {
            return Response.json({
                ...resume,
                phone: JSON.parse(String(init.body)).phone,
            });
        }
        if (
            path === '/api/v1/admin/resumes/101/' &&
            init?.method === 'DELETE'
        ) {
            expect(init.body).toBeUndefined();
            return new Response(null, { status: 204 });
        }
        return Response.json({ detail: 'unexpected' }, { status: 500 });
    });

    expect(await api.moderation.review(101, query)).toMatchObject({
        kind: 'unavailable',
    });
    expect(await api.moderation.skip(101, 0)).toMatchObject({
        kind: 'unavailable',
        capability: 'A11',
    });
    expect(calls).toEqual([]);

    expect(await api.moderation.approve(101, '+380501112233', 0)).toMatchObject(
        {
            kind: 'ok',
            data: { id: 101, phone: '+380501112233' },
        },
    );
    expect(await api.moderation.reject(101, 0)).toMatchObject({ kind: 'ok' });
    expect(calls).toEqual([
        'POST /api/v1/admin/resumes/101/approve/',
        'DELETE /api/v1/admin/resumes/101/',
    ]);
});

it('preserves deletion errors and does not report a rejected resume as successful', async () => {
    for (const status of [403, 404, 409, 500]) {
        const api = createApiServices(async (path, init) => {
            expect(path).toBe('/api/v1/admin/resumes/101/');
            expect(init?.method).toBe('DELETE');
            expect(init?.body).toBeUndefined();
            return Response.json(
                { detail: 'Отклонение не выполнено' },
                { status },
            );
        });
        expect(await api.moderation.reject(101, 0)).toMatchObject({
            kind: 'error',
            status,
            message: 'Отклонение не выполнено',
        });
    }
});
