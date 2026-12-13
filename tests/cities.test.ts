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
