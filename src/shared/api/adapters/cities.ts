import type { WireClient } from '../wire';
import {
    ok,
    type CityOption,
    type Services,
    type CityInput,
    type Source,
    type Task,
} from '../contracts';
import type { AdminCitySource } from '../generated/dto';
import { readPages } from './read-pages';
import { apiSource } from '../query';
import { map, missing, city, cityBody } from '../mappers';

function settings(c: AdminCitySource) {
    return {
        externalId: c.source_id,
        ageFrom: c.age_from,
        ageTo: c.age_to,
        enabled: c.enabled,
        remote: c.remote,
        processedAt: c.processed_at,
    };
}
export function createCitiesServices(
    wire: WireClient,
): Pick<Services, 'cities'> {
    function readSource(
        source: Source,
        isHidden = false,
    ): Task<AdminCitySource[]> {
        const site = apiSource(source);
        return readPages<AdminCitySource, AdminCitySource>(
            async (current) => {
                const result = await wire('admin_cities_list', {
                    query: {
                        source: [site],
                        is_hidden: isHidden ? true : undefined,
                        page_size: 100,
                        [site + '_page']: current,
                    },
                });
                if (result.kind !== 'ok') {
                    return result;
                }
                const groups = Array.isArray(result.data)
                    ? result.data
                    : [result.data];
                const matching = groups.filter((group) => group[site]);
                const group = matching[0]?.[site];
                if (!group || matching.length !== 1) {
                    return {
                        kind: 'error',
                        code: 'contract',
                        message:
                            'Не удалось определить список городов источника',
                    };
                }
                if (group.results.some((item) => item.is_hidden !== isHidden)) {
                    return {
                        kind: 'error',
                        code: 'contract',
                        message:
                            'Видимость городов изменилась. Обновите список.',
                    };
                }
                return ok(group);
            },
            (item) => item,
        );
    }
    return {
        cities: {
            active: async () => {
                const cities = new Map<number, CityOption>();
                let workPages = 1;
                let robotaPages = 1;
                for (
                    let current = 1;
                    current <= Math.max(workPages, robotaPages);
                    current++
                ) {
                    const result = await wire('cities_retrieve', {
                        query: {
                            page_size: 100,
                            work_ua_page: current <= workPages ? current : 1,
                            robota_ua_page:
                                current <= robotaPages ? current : 1,
                        },
                    });
                    if (result.kind !== 'ok') {
                        return result;
                    }
                    const { work_ua, robota_ua } = result.data;
                    workPages = work_ua.total_pages;
                    robotaPages = robota_ua.total_pages;
                    for (const [source, group] of [
                        ['work', work_ua],
                        ['robotaua', robota_ua],
                    ] as const) {
                        if (current > group.total_pages) {
                            continue;
                        }
                        for (const { id, name } of group.results) {
                            const entry: CityOption = cities.get(id) ?? {
                                id,
                                label: name,
                                sources: [],
                            };
                            if (!entry.sources.includes(source)) {
                                entry.sources.push(source);
                            }
                            cities.set(id, entry);
                        }
                    }
                }
                return ok(
                    [...cities.values()].sort((a, b) =>
                        a.label.localeCompare(b.label, 'uk'),
                    ),
                );
            },
            search: missing(
                'A05',
                'Каталог городов для поиска не опубликован.',
            ),
            pending: async (source) =>
                map(await readSource(source), (items) =>
                    items
                        .filter((item) => item.enabled)
                        .map(({ id, name, pending_resumes_count }) => ({
                            id,
                            name,
                            count: pending_resumes_count,
                        })),
                ),
            list: async (isHidden = false) => {
                const [work, robota] = await Promise.all([
                    readSource('work', isHidden),
                    readSource('robotaua', isHidden),
                ]);
                if (work.kind !== 'ok') {
                    return work;
                }
                if (robota.kind !== 'ok') {
                    return robota;
                }
                const other = new Map(
                    robota.data.map((item) => [item.id, item]),
                );
                const cities = [];
                for (const item of work.data) {
                    const match = other.get(item.id);
                    if (!match || work.data.length !== other.size) {
                        return {
                            kind: 'error',
                            code: 'contract',
                            message: 'Списки городов источников расходятся',
                        };
                    }
                    cities.push({
                        id: item.id,
                        name: item.name,
                        isHidden: item.is_hidden,
                        sources: {
                            work: settings(item),
                            robotaua: settings(match),
                        },
                    });
                }
                if (cities.length !== other.size) {
                    return {
                        kind: 'error',
                        code: 'contract',
                        message: 'Списки городов источников расходятся',
                    };
                }
                return ok(cities);
            },
            detail: async (id) =>
                map(
                    await wire('admin_cities_retrieve', { path: { id } }),
                    city,
                ),
            create: async (input: CityInput) => {
                const name = input.name.trim();
                if (!name) {
                    return {
                        kind: 'error',
                        code: 'validation',
                        message: 'Укажите название города',
                        fields: { name: 'Обязательное поле' },
                    };
                }

                const body = { ...cityBody(input), name };

                return map(await wire('admin_cities_create', { body }), city);
            },
            update: async (id, input) =>
                map(
                    await wire('admin_cities_partial_update', {
                        path: { id },
                        body: cityBody(input),
                    }),
                    city,
                ),
        },
    };
}
