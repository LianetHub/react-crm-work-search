import type { WireClient } from '../wire';
import { type Services, type CityInput } from '../contracts';
import { map, missing, page, city, cityBody } from '../mappers';

export function createCitiesServices(
    wire: WireClient,
): Pick<Services, 'cities'> {
    return {
        cities: {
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
            remove: missing(
                'A09',
                'Удаление города не описано в API (нужен DELETE /api/v1/admin/cities/{id}/).',
            ),
        },
    };
}
