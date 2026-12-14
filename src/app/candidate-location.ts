import { readCityIds, writeCityIds } from '@/shared/lib/city-ids';
import { RESUME_STATUS_CODES } from '@/shared/api/types';
import type { Source, Status } from '@/shared/api/contracts';

export interface CandidateLocation {
    source: Source | 'all';
    statuses: Status[];
    cityIds?: number[];
    ageFrom?: number;
    ageTo?: number;
    gender?: 'male' | 'female';
    page: number;
    pageSize: number;
    selected?: number;
    view: 'list' | 'carousel';
}

function positive(value: string | null, fallback?: number): number | undefined {
    const number = Number(value);
    const isPositiveInteger =
        Boolean(value) &&
        /^[1-9]\d*$/.test(value!) &&
        Number.isSafeInteger(number);

    return isPositiveInteger ? number : fallback;
}

export function parseCandidateLocation(search: string): CandidateLocation {
    const query = new URLSearchParams(search);

    const sourceParam = query.get('source');
    const gender = query.get('gender');
    const age = (name: string) => {
        const raw = query.get(name);
        return raw && /^\d{1,3}$/.test(raw) ? Number(raw) : undefined;
    };
    const pageSizeRaw = positive(query.get('pageSize'), 5)!;

    const source: Source | 'all' =
        sourceParam === 'work' || sourceParam === 'robotaua'
            ? sourceParam
            : 'all';
    const pageSize = [5, 10, 20, 50, 100].includes(pageSizeRaw)
        ? pageSizeRaw
        : 5;

    return {
        source,
        statuses: RESUME_STATUS_CODES.filter((status) =>
            query.getAll('status').includes(status),
        ),
        cityIds: readCityIds(query),
        gender: gender === 'male' || gender === 'female' ? gender : undefined,
        ageFrom: age('ageFrom'),
        ageTo: age('ageTo'),
        page: positive(query.get('page'), 1)!,
        pageSize,
        selected: positive(query.get('selected')),
        view: query.get('view') === 'carousel' ? 'carousel' : 'list',
    };
}

export function candidateUrl(state: CandidateLocation, id?: number): string {
    const query = new URLSearchParams({ source: state.source });

    for (const status of RESUME_STATUS_CODES) {
        if (state.statuses.includes(status)) {
            query.append('status', status);
        }
    }

    writeCityIds(query, state.cityIds);
    if (state.ageFrom !== undefined) {
        query.set('ageFrom', String(state.ageFrom));
    }
    if (state.ageTo !== undefined) {
        query.set('ageTo', String(state.ageTo));
    }
    if (state.gender) {
        query.set('gender', state.gender);
    }
    if (state.page !== 1) {
        query.set('page', String(state.page));
    }
    if (state.pageSize !== 5) {
        query.set('pageSize', String(state.pageSize));
    }
    if (state.view === 'carousel') {
        query.set('view', 'carousel');
    }
    if (state.selected && id === undefined) {
        query.set('selected', String(state.selected));
    }

    const suffix = id === undefined ? '' : `/${id}`;

    return `/app/candidates${suffix}?${query}`;
}

export function changeCandidateFilters(
    state: CandidateLocation,
    patch: Partial<
        Pick<
            CandidateLocation,
            'source' | 'statuses' | 'cityIds' | 'ageFrom' | 'ageTo' | 'gender'
        >
    >,
): CandidateLocation {
    return { ...state, ...patch, page: 1, selected: undefined };
}
