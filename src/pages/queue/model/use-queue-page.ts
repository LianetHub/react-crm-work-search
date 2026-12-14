import { useCandidateCities, candidateCityLabel } from '@/features/candidates';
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
import { formatAge, resumeStamp, kyivDate, localMidnight } from '@/shared/lib';
import type { Candidate, Page, Result } from '@/shared/api/contracts';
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

type QueueListQuery = UseQueryResult<Result<Page<Candidate>>>;

export function useQueuePage() {
    const { search } = useLocation();

    const navigate = useNavigate();

    const { profile } = useServiceSession();

    const cache = useQueryClient();

    const location = useMemo(() => parseQueueLocation(search), [search]);

    const source = location.source === 'all' ? undefined : location.source;

    const [today, setToday] = useState(() => kyivDate(Date.now()));

    useEffect(() => {
        const updateDay = () => setToday(kyivDate(Date.now()));
        const timer = window.setInterval(updateDay, 60_000);
        window.addEventListener('focus', updateDay);

        return () => {
            window.clearInterval(timer);
            window.removeEventListener('focus', updateDay);
        };
    }, []);

    const list = useQuery({
        queryKey: ['queue', profile?.id, location],
        queryFn: () =>
            runtime.services.moderation.list({
                page: location.page,
                pageSize: location.pageSize,
                ...queueFilters(location),
                skipped: location.status === 'skipped',
                source,
            }),
        enabled: profile?.role === 'admin',
    });

    const summary = useQuery({
        queryKey: ['queue-summary', profile?.id, source, today],
        queryFn: () =>
            runtime.services.moderation.summary({
                source,
                startAt: localMidnight(today),
                endAt: new Date().toISOString(),
            }),
        staleTime: 30_000,
        enabled: profile?.role === 'admin',
    });

    const data = list.data?.kind === 'ok' ? list.data.data : undefined;

    const state = resolveQueueViewState(list, data?.items.length);

    useEffect(() => {
        if (
            location.page > 1 &&
            list.data?.kind === 'error' &&
            list.data.status === 404
        ) {
            navigate(queueUrl({ ...location, page: 1 }), { replace: true });
            return;
        }
        if (!data) {
            return;
        }

        seedQueueReviews(
            cache,
            profile?.id,
            data.items,
            location.source,
            location.status,
        );

        const lastPage = Math.max(1, data.totalPages);

        if (location.page > lastPage) {
            navigate(queueUrl({ ...location, page: lastPage }), {
                replace: true,
            });
        }
    }, [data, list.data, location, navigate, cache, profile?.id]);

    const refresh = () => {
        void cache.invalidateQueries({ queryKey: ['queue'] });
        void cache.invalidateQueries({ queryKey: ['queue-summary'] });
        void cache.invalidateQueries({ queryKey: ['audit'] });
    };

    const { cities } = useCandidateCities();
    const rows = (data?.items ?? []).map((candidate) => ({
        candidate,
        arrival: resumeStamp(candidate),
        meta: buildRowMeta(
            candidate,
            cities.find((c) => c.id === candidate.searchCityId)?.label,
        ),
    }));

    const summaryData =
        summary.data?.kind === 'ok' ? summary.data.data : undefined;

    const [purging, setPurging] = useState(false);
    const view: QueueViewProps = {
        state,
        location,
        count: data?.count ?? 0,
        pageCount: data?.totalPages ?? 1,
        summary: summaryData,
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
