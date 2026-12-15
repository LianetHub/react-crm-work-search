import { queryOptions } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import type { Source, Result, Page, Candidate } from '@/shared/api/contracts';
import { queueFilters, type QueueLocation } from './queue-location';

const freshness = 15000;

export function queueCities(owner: string | undefined, source: Source) {
    return queryOptions({
        queryKey: ['queue-summary', owner, source],
        queryFn: () => runtime.services.cities.pending(source),
        staleTime: (query) => (query.state.data?.kind === 'ok' ? freshness : 0),
    });
}

export function queuePage(owner: string | undefined, location: QueueLocation) {
    return queryOptions<Result<Page<Candidate>>>({
        queryKey: ['queue', owner, location],
        staleTime: (query) => (query.state.data?.kind === 'ok' ? freshness : 0),
        queryFn: async ({ client, signal }) => {
            const cityId = location.cityIds?.[0];
            let pendingCount: number | undefined;
            if (cityId) {
                const summary = await client.fetchQuery(
                    queueCities(owner, location.source),
                );
                if (summary.kind !== 'ok') {
                    return summary;
                }
                const city = summary.data.find((item) => item.id === cityId);
                if (!city) {
                    return {
                        kind: 'error',
                        code: 'validation',
                        message: 'Город выключен. Выберите другой город.',
                    } as const;
                }
                pendingCount = city.count;
            }
            signal.throwIfAborted();
            return runtime.services.moderation.list(
                {
                    page: location.page,
                    pageSize: location.pageSize,
                    ...queueFilters(location),
                    pendingCount,
                },
                signal,
            );
        },
    });
}
