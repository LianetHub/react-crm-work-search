import { it, expect } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import { parseResumeLink } from '../src/shared/lib/resume-link';
const work = 'https://www.work.ua/resumes/1234567/';
const robota = 'https://robota.ua/candidates/1234567';

it('recognizes both sources, canonicalizes tracking links and rejects other addresses', () => {
    expect(parseResumeLink('  ' + work + '?utm_source=demo#top ')).toEqual({
        source: 'work',
        externalId: '1234567',
        url: work,
    });
    expect(
        parseResumeLink('https://www.robota.ua/candidates/1234567/'),
    ).toEqual({
        source: 'robotaua',
        externalId: '1234567',
        url: robota,
    });
    for (const url of [
        'http://work.ua/resumes/1/',
        'https://work.ua.evil.test/resumes/1',
        'https://work.ua@evil.test/resumes/1',
        'https://user@work.ua/resumes/1',
        'https://work.ua:8443/resumes/1',
        'https://work.ua/jobs/1',
        'https://robota.ua/candidates/all',
        'javascript:alert(1)',
        'https://work.ua/resumes/0/',
    ])
        expect(parseResumeLink(url)).toBeNull();
});

it('posts import by source and external_id', async () => {
    const calls: { path: string; body: unknown }[] = [];
    const s = createApiServices(async (path, init) => {
        calls.push({
            path: `${init?.method ?? 'GET'} ${path}`,
            body: init?.body ? JSON.parse(String(init.body)) : undefined,
        });
        return Response.json(
            {
                id: 9001,
                source: 'work_ua',
                search_city_id: 12,
                external_id: '1234567',
                full_name: 'Imported',
                job_title: 'Role',
                age: null,
                photo_url: null,
                phone: '+380671234567',
                residence_city: null,
                work_locations: null,
                work_experience: null,
                education: null,
                is_trash: false,
                created_at: '2026-12-07T00:00:00Z',
                filled_at: '2026-12-07T00:00:00Z',
                gender: null,
                claimed_at: null,
                accepted_at: '2026-12-07T00:00:00Z',
            },
            { status: 201 },
        );
    });

    const created = await s.import.importResume({
        searchCityId: 12,
        source: 'work',
        externalId: '1234567',
        phone: '+380671234567',
    });
    expect(created).toMatchObject({
        kind: 'ok',
        data: {
            kind: 'created',
            candidate: { id: 9001, externalId: '1234567' },
        },
    });
    expect(calls).toEqual([
        {
            path: 'POST /api/v1/admin/resumes/import/',
            body: {
                source: 'work_ua',
                search_city_id: 12,
                external_id: '1234567',
                phone: '+380671234567',
            },
        },
    ]);
});
