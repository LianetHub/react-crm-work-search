import { RESUME_STATUS_CODES } from '@/shared/api/types';
import type { Source, Status } from '@/shared/api/contracts';

export interface CandidateLocation {
    source: Source | 'all';
    statuses: Status[];
    city?: string;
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
    const cityParam = query.get('city');
    const pageSizeRaw = positive(query.get('pageSize'), 5)!;

    const source: Source | 'all' =
        sourceParam === 'work' || sourceParam === 'robotaua'
            ? sourceParam
            : 'all';
    const city = cityParam?.trim() || undefined;
    const pageSize = [5, 10, 20, 50, 100].includes(pageSizeRaw)
        ? pageSizeRaw
        : 5;

    return {
        source,
        statuses: RESUME_STATUS_CODES.filter((status) =>
            query.getAll('status').includes(status),
        ),
        city,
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

    if (state.city) {
        query.set('city', state.city);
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
    patch: Partial<Pick<CandidateLocation, 'source' | 'statuses' | 'city'>>,
): CandidateLocation {
    return { ...state, ...patch, page: 1, selected: undefined };
}
