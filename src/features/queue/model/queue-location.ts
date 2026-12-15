import { readCityIds, writeCityIds } from '@/shared/lib/city-ids';
import type { Source } from '@/shared/api/contracts';

export interface QueueLocation {
    source: Source;
    status: 'pending';
    cityIds?: number[];
    page: number;
    pageSize: number;
}
export const QUEUE_PAGE_SIZE = 20;
export const QUEUE_PAGE_SIZES = [5, 10, 20, 50, 100] as const;
export function parseQueueLocation(search: string): QueueLocation {
    const params = new URLSearchParams(search);
    const page = Number(params.get('page'));
    const pageSize = Number(params.get('pageSize'));

    const source = params.get('source');
    return {
        source: source === 'robotaua' ? 'robotaua' : 'work',
        cityIds: readCityIds(params)?.slice(0, 1),
        status: 'pending',
        page: Number.isSafeInteger(page) && page > 0 ? page : 1,
        pageSize:
            QUEUE_PAGE_SIZES.find((size) => size === pageSize) ??
            QUEUE_PAGE_SIZE,
    };
}
export function queueUrl(location: QueueLocation, id?: number) {
    const params = new URLSearchParams({
        source: location.source,
    });
    writeCityIds(params, location.cityIds);

    if (location.page > 1) {
        params.set('page', String(location.page));
    }
    if (location.pageSize !== QUEUE_PAGE_SIZE) {
        params.set('pageSize', String(location.pageSize));
    }

    return '/admin/resumes' + (id ? '/' + id : '') + '?' + params.toString();
}

export const sourceLabel = (source: Source | 'all' | 'manual') => {
    if (source === 'work') {
        return 'Work.ua';
    }
    if (source === 'robotaua') {
        return 'Robota.ua';
    }
    if (source === 'manual') {
        return 'Вручную';
    }

    return 'Все источники';
};

export function queueFilters(location: QueueLocation) {
    return {
        cityIds: location.cityIds,
        source: location.cityIds?.length ? location.source : undefined,
        accepted: false,
    };
}
