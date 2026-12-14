export function readCityIds(params: URLSearchParams) {
    const ids = params
        .getAll('city')
        .filter((value) => /^[1-9]\d*$/.test(value))
        .map(Number)
        .filter(Number.isSafeInteger);
    return ids.length ? [...new Set(ids)] : undefined;
}
export function writeCityIds(params: URLSearchParams, ids?: number[]) {
    for (const id of ids ?? []) {
        params.append('city', String(id));
    }
}
