import { readCityIds, writeCityIds } from '@/shared/lib/city-ids';
import type { Source } from '@/shared/api/contracts';

export interface QueueLocation {
    source: Source | 'all';
    status: 'pending' | 'skipped' | 'accepted' | 'trash';
    filled?: boolean;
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

    const status = params.get('status');
    return {
        source: 'all',
        cityIds: readCityIds(params),
        status:
            status === 'accepted' || status === 'trash' ? status : 'pending',
        ...(params.get('filled') === 'true' ? { filled: true } : {}),
        page: Number.isSafeInteger(page) && page > 0 ? page : 1,
        pageSize:
            QUEUE_PAGE_SIZES.find((size) => size === pageSize) ??
            QUEUE_PAGE_SIZE,
    };
}
export function queueUrl(location: QueueLocation, id?: number) {
    const params = new URLSearchParams({
        source: location.source,
        status: location.status,
    });
    writeCityIds(params, location.cityIds);
    if (location.filled) {
        params.set('filled', 'true');
    }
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
        accepted: location.status === 'accepted',
        filled: location.filled || undefined,
        isTrash: location.status === 'trash' || undefined,
    };
}
