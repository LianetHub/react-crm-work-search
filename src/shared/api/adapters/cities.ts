import type { WireClient } from '../wire';
import {
    ok,
    type CityOption,
    type Services,
    type CityInput,
} from '../contracts';
import { map, missing, page, city, cityBody } from '../mappers';

export function createCitiesServices(
    wire: WireClient,
): Pick<Services, 'cities'> {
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
            list: async (q) =>
                map(
                    await wire('admin_cities_list', {
                        query: {
                            page: q.page,
                            page_size: q.pageSize,
                        },
                    }),
                    (d) => page(d, city),
                ),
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
