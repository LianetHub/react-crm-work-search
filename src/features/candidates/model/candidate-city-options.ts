import type { CityOption, Source } from '@/shared/api/contracts';

export function candidateCityOptions(
    cities: readonly CityOption[],
    source: Source | 'all' | 'manual' = 'all',
) {
    return cities
        .filter(
            (city) =>
                source === 'all' ||
                source === 'manual' ||
                city.sources.includes(source),
        )
        .map((city) => ({ value: String(city.id), label: city.label }));
}
export function citySummary(cities: readonly CityOption[], ids?: number[]) {
    if (!ids?.length) {
        return '';
    }
    return ids
        .map((id) => cities.find((city) => city.id === id)?.label ?? '№ ' + id)
        .join(', ');
}
export function candidateCityLabel(residence: string | null, search?: string) {
    if (!search || search === residence) {
        return residence || search || '';
    }
    return residence
        ? residence + ' (поиск — ' + search + ')'
        : 'Поиск — ' + search;
}
