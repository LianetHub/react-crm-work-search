import { candidateCityLabel } from '@/features/candidates';
import type { QueueViewProps, QueueViewState } from '@/widgets/queue-panel';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    useQuery,
    useQueryClient,
    type UseQueryResult,
} from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import { formatAge, resumeStamp } from '@/shared/lib';
import type { Candidate, Result } from '@/shared/api/contracts';
import {
    parseQueueLocation,
    queueFilters,
    queueUrl,
    seedQueueReviews,
} from '@/features/queue';

function resolveQueueViewState(
    list: QueueListQuery,
    itemCount: number | undefined,
): QueueViewState {
    if (list.isPending) {
        return 'loading';
    }

    if (list.data?.kind === 'unavailable') {
        return 'unavailable';
    }

    if (list.data?.kind === 'error' && list.data.code === 'network') {
        return 'offline';
    }

    if (list.isError || list.data?.kind === 'error') {
        return 'error';
    }

    if (itemCount) {
        return 'ready';
    }

    return 'empty';
}

function buildRowMeta(candidate: Candidate, search?: string): string {
    const city =
        candidateCityLabel(candidate.city, search) || 'Город не указан';
    const age =
        candidate.age === null ? 'Возраст не указан' : formatAge(candidate.age);

    return [city, age].join(', ');
}

type QueueListQuery = Pick<
    UseQueryResult<Result<unknown>>,
    'isPending' | 'isError' | 'data'
>;

export function useQueuePage() {
    const { search } = useLocation();

    const navigate = useNavigate();

    const { profile } = useServiceSession();

    const cache = useQueryClient();

    const location = useMemo(() => parseQueueLocation(search), [search]);

    const source = location.source;
    const cityId = location.cityIds?.[0];
    const cities = useQuery({
        queryKey: ['queue-summary', profile?.id, source],
        queryFn: () => runtime.services.cities.pending(source),
        enabled: profile?.role === 'admin',
        refetchInterval: cityId ? false : 30000,
    });
    const groups = cities.data?.kind === 'ok' ? cities.data.data : [];
    const city = groups.find((c) => c.id === cityId);
    const list = useQuery({
        queryKey: ['queue', profile?.id, location],
        queryFn: () =>
            runtime.services.moderation.list({
                page: location.page,
                pageSize: location.pageSize,
                ...queueFilters(location),
            }),
        enabled: profile?.role === 'admin' && !!city,
    });
    const data = list.data?.kind === 'ok' ? list.data.data : undefined;

    const state = city
        ? resolveQueueViewState(list, data?.items.length)
        : resolveQueueViewState(cities, groups.length);
    const start = new URLSearchParams(search).has('start');

    useEffect(() => {
        if (
            location.page > 1 &&
            list.data?.kind === 'error' &&
            list.data.status === 404
        ) {
            navigate(queueUrl({ ...location, page: 1 }), { replace: true });
            return;
        }
        if (!data || !city) {
            return;
        }

        seedQueueReviews(
            cache,
            profile?.id,
            data.items,
            location.source,
            location.status,
        );

        if (start && data.items[0] && !list.isFetching) {
            navigate(queueUrl(location, data.items[0].id), { replace: true });
            return;
        }
        const lastPage = Math.max(1, data.totalPages);

        if (location.page > lastPage) {
            navigate(queueUrl({ ...location, page: lastPage }), {
                replace: true,
            });
        }
    }, [
        data,
        list.data,
        location,
        navigate,
        cache,
        profile?.id,
        city,
        start,
        list.isFetching,
    ]);

    const refresh = () => {
        void cache.invalidateQueries({ queryKey: ['queue'] });
        void cache.invalidateQueries({ queryKey: ['queue-summary'] });
        void cache.invalidateQueries({ queryKey: ['audit'] });
    };

    const rows = (data?.items ?? []).map((candidate) => ({
        candidate,
        arrival: resumeStamp(candidate),
        meta: buildRowMeta(candidate, city?.name),
    }));

    const [purging, setPurging] = useState(false);
    const view: QueueViewProps = {
        state,
        location,
        count: data?.count ?? 0,
        pageCount: data?.totalPages ?? 1,
        cities: groups,
        city,
        onCity: (id) =>
            navigate(
                queueUrl({ ...location, cityIds: [id], page: 1 }) + '&start=1',
            ),
        rows,
        onChange: (next) => navigate(queueUrl(next)),
        onOpen: (id) => navigate(queueUrl(location, id)),
        onAdd: () =>
            navigate(
                '/admin/resumes/import?' +
                    new URLSearchParams({
                        returnTo: queueUrl(location),
                    }),
            ),
        onRetry: refresh,
        onPurge: () => setPurging(true),
    };

    return { view, purging, close: () => setPurging(false) };
}
