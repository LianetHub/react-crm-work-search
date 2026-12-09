import type { Candidate, CityOption } from '@/shared/api/contracts';

export function candidateCityOptions(
    candidates: readonly Pick<Candidate, 'city'>[],
): CityOption[] {
    const cities = new Map<string, string>();

    for (const candidate of candidates) {
        const name = candidate.city?.trim();
        if (!name) {
            continue;
        }

        const key = name.toLocaleLowerCase('uk');
        if (!cities.has(key)) {
            cities.set(key, name);
        }
    }

    return [...cities.values()]
        .sort((left, right) => left.localeCompare(right, 'uk'))
        .map((name) => ({ code: name, label: name, residenceCity: name }));
}

export function candidateCitySelectOptions(
    cities: readonly CityOption[],
    selected?: string,
) {
    const options = cities.map((city) => ({
        value: city.residenceCity,
        label: city.label,
    }));

    // Keep a filter restored from the URL visible before its page arrives.
    if (selected && !options.some((option) => option.value === selected)) {
        options.push({ value: selected, label: selected });
    }

    return [{ value: '', label: 'Все города' }, ...options];
}
