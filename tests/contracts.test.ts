import { test } from 'vitest';
import assert from 'node:assert/strict';
import { createApiServices } from '../src/shared/api/services.ts';
import { candidateRequest, serializeQuery } from '../src/shared/api/query.ts';

test('query keeps repeated values, false and zero; omits only undefined/null', () => {
    assert.equal(
        serializeQuery({
            source: ['work_ua', 'robota_ua'],
            status: ['new', 'viewed'],
            has_note: false,
            page: 1,
            missing: undefined,
            nil: null,
        }),
        'source=work_ua&source=robota_ua&status=new&status=viewed&has_note=false&page=1',
    );
});

test('UI source is translated and the full city name reaches the API', () => {
    const result = candidateRequest({
        sources: ['work'],
        city: ' Дніпро ',
        statuses: ['new'],
        page: 2,
        pageSize: 5,
    });
    assert.deepEqual(result, {
        kind: 'ok',
        data: {
            source: ['work_ua'],
            residence_city: 'Дніпро',
            status: ['new'],
            page: 2,
            page_size: 5,
        },
    });
    assert.equal(
        candidateRequest({ q: 'manager', page: 1, pageSize: 5 }).kind,
        'unavailable',
    );
});

test('status PATCH preserves explicit null, note 404 remains an error', async () => {
    const requests: { path: string; init?: RequestInit }[] = [];
    const api = createApiServices(async (path, init) => {
        requests.push({ path, init });
        return path.includes('/note/')
            ? Response.json({ detail: 'Резюме не найдено.' }, { status: 404 })
            : Response.json({ status: null });
    });
    assert.deepEqual(await api.candidates.setStatus(12, null), {
        kind: 'ok',
        data: null,
        status: 200,
    });
    assert.equal(requests[0].path, '/api/v1/client/resumes/12/status/');
    assert.equal(requests[0].init?.body, '{"status":null}');
    const note = await api.candidates.note(12);
    assert.equal(note.kind, 'error');
    if (note.kind === 'error') assert.equal(note.status, 404);
});

test('only the documented missing personal note becomes an empty editable note', async () => {
    for (const detail of [
        'Личная заметка не найдена.',
        'Резюме не найдено.',
        'Не найдено',
    ]) {
        const api = createApiServices(async () =>
            Response.json({ detail }, { status: 404 }),
        );
        const result = await api.candidates.note(12);
        if (detail === 'Личная заметка не найдена.') {
            assert.deepEqual(result, { kind: 'ok', data: '' });
        } else {
            assert.equal(result.kind, 'error');
        }
    }
});

test('unsupported capabilities cannot produce requests or mock success', async () => {
    const api = createApiServices(async () => {
        throw Error('Must not call transport');
    });
    assert.equal((await api.candidates.detail(1)).kind, 'unavailable');
    assert.equal(
        (await api.candidates.list({ q: 'sales', page: 1, pageSize: 5 })).kind,
        'unavailable',
    );
    assert.equal(
        (await api.moderation.list({ source: 'work', page: 1, pageSize: 9 }))
            .kind,
        'unavailable',
    );
    assert.equal(
        (
            await api.moderation.list({
                page: 1,
                pageSize: 9,
                skipped: true,
            })
        ).kind,
        'unavailable',
    );
    assert.equal(
        (
            await api.moderation.purge({
                sources: ['work'],
                confirmationToken: 'unconfirmed',
            })
        ).kind,
        'unavailable',
    );
    assert.equal((await api.cities.remove(12)).kind, 'unavailable');
});

test('city PATCH preserves false, null and empty ID and omits unedited source', async () => {
    let body: unknown;
    const api = createApiServices(async (_path, init) => {
        body = JSON.parse(String(init?.body));
        return Response.json({ detail: 'validation' }, { status: 400 });
    });
    await api.cities.update(1, {
        sources: { work: { externalId: '', ageFrom: null, enabled: false } },
    });
    assert.deepEqual(body, {
        work_ua_id: '',
        work_ua_age_from: null,
        work_ua_enabled: false,
    });
});

test('malformed success and network errors remain distinct', async () => {
    const bad = createApiServices(async () =>
        Response.json({ status: 'made_up' }),
    );
    const result = await bad.candidates.status(1);
    assert.equal(result.kind, 'error');
    if (result.kind === 'error') assert.equal(result.code, 'contract');
    const offline = createApiServices(async () => {
        throw new TypeError('Failed to fetch');
    });
    const failure = await offline.candidates.note(1);
    assert.equal(failure.kind, 'error');
    if (failure.kind === 'error') assert.equal(failure.code, 'network');
});

test('manual-create optional fields are omitted before schema validation', async () => {
    let sent: unknown;
    const api = createApiServices(async (_path, init) => {
        sent = JSON.parse(String(init?.body));
        return Response.json({ detail: 'duplicate' }, { status: 409 });
    });
    const result = await api.import.createManual({
        source: 'work',
        fullName: 'Demo Candidate',
        jobTitle: 'Demo role',
        phone: '+380000000000',
    });
    assert.deepEqual(sent, {
        source: 'work_ua',
        full_name: 'Demo Candidate',
        job_title: 'Demo role',
        phone: '+380000000000',
    });
    assert.equal(result.kind, 'error');
    if (result.kind === 'error') assert.equal(result.status, 409);
});
