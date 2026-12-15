import { it, expect, vi } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import type { Result } from '../src/shared/api/contracts';
import { cityCreateInput, emptyCityCreateDraft } from '@/features/autoload';

it.each([
    ['Київ', 'kyiv'],
    ['Львів', 'lviv'],
    ['Біла Церква', 'bila-tserkva'],
    ['Кам’янець-Подільський', 'kamianets-podilskyi'],
    ['Запоріжжя', 'zaporizhzhia'],
    ['  New York  ', 'new-york'],
    ['Харьков', 'kharkov'],
])('generates both source IDs from %s', (name, expected) => {
    const draft = { ...emptyCityCreateDraft(), name };
    const input = cityCreateInput(draft);
    expect(input.sources?.work?.externalId).toBe(expected);
    expect(input.sources?.robotaua?.externalId).toBe(expected);
    expect(input.name).toBe(name.trim());
    expect(
        cityCreateInput({ ...draft, name: 'Одеса' }).sources?.work?.externalId,
    ).toBe('odesa');
});
const data = <T>(r: Result<T>): T => {
    if (r.kind !== 'ok') throw Error(JSON.stringify(r));
    return r.data;
};

it('serializes explicit CityWrite fields and does not expose city deletion', async () => {
    const fetcher = vi.fn(async (path: string, init?: RequestInit) => {
        expect(path).toBe('/api/v1/admin/cities/');
        expect(init?.method).toBe('POST');
        expect(JSON.parse(String(init?.body))).toEqual({
            name: 'Киев',
            work_ua_id: 'kyiv',
            work_ua_age_from: 18,
            work_ua_age_to: 60,
            work_ua_enabled: true,
            robota_ua_id: '1',
            robota_ua_age_from: 18,
            robota_ua_age_to: 60,
            robota_ua_enabled: true,
        });
        return new Response(
            JSON.stringify({
                id: 77,
                is_hidden: false,
                name: 'Киев',
                work_ua_id: 'kyiv',
                work_ua_age_from: 18,
                work_ua_age_to: 60,
                work_ua_enabled: true,
                robota_ua_id: '1',
                robota_ua_age_from: 18,
                robota_ua_age_to: 60,
                robota_ua_enabled: true,
                work_ua_remote: false,
                robota_ua_remote: false,
                work_ua_processed_at: null,
                robota_ua_processed_at: null,
            }),
            { status: 201, headers: { 'Content-Type': 'application/json' } },
        );
    });
    const s = createApiServices(fetcher);
    expect(
        data(
            await s.cities.create({
                name: 'Киев',
                sources: {
                    work: {
                        externalId: 'kyiv',
                        ageFrom: 18,
                        ageTo: 60,
                        enabled: true,
                    },
                    robotaua: {
                        externalId: '1',
                        ageFrom: 18,
                        ageTo: 60,
                        enabled: true,
                    },
                },
            }),
        ),
    ).toMatchObject({
        id: 77,
        name: 'Киев',
        sources: {
            work: { externalId: 'kyiv', enabled: true, ageFrom: 18, ageTo: 60 },
            robotaua: {
                externalId: '1',
                enabled: true,
                ageFrom: 18,
                ageTo: 60,
            },
        },
    });
    expect(fetcher).toHaveBeenCalledTimes(1);
    expect(s.cities).not.toHaveProperty('remove');
    expect(fetcher).toHaveBeenCalledTimes(1);
});

it('loads every hidden page for both sources, while the review queue only requests visible cities', async () => {
    const reads: string[] = [];
    const api = createApiServices(async (path) => {
        const params = new URL(path, 'https://example.test').searchParams;
        const site = params.get('source')!;
        const current = Number(params.get(site + '_page'));
        const hidden = params.get('is_hidden');
        reads.push([site, current, hidden].join('/'));
        const total = hidden ? 2 : 1;
        const item = {
            id: current,
            name: 'Город ' + current,
            is_hidden: hidden === 'true',
            source_id: String(current),
            age_from: null,
            age_to: null,
            enabled: site === 'work_ua',
            remote: false,
            processed_at: null,
            pending_resumes_count: 5,
        };
        return Response.json({
            [site]: {
                count: total,
                current_page: current,
                total_pages: total,
                page_size: 1,
                items_on_page: 1,
                next: null,
                previous: null,
                results: [item],
            },
        });
    });
    const hidden = data(await api.cities.list(true));
    expect(hidden.map((city) => city.id)).toEqual([1, 2]);
    expect(hidden[1]).toMatchObject({
        isHidden: true,
        sources: { work: { enabled: true }, robotaua: { enabled: false } },
    });
    expect(reads.sort()).toEqual([
        'robota_ua/1/true',
        'robota_ua/2/true',
        'work_ua/1/true',
        'work_ua/2/true',
    ]);
    expect(data(await api.cities.pending('work'))).toEqual([
        { id: 1, name: 'Город 1', count: 5 },
    ]);
    expect(reads.at(-1)).toBe('work_ua/1/');
});
