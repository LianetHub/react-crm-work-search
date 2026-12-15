import { useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { useServiceSession } from '@/app/hooks';
import { runtime } from '@/app/runtime';
import type { ScheduledCall } from '@/shared/api/contracts';

const pageSize = 9;

function upcomingPage(calls: ScheduledCall[], page: number, now: number) {
    const future = calls
        .filter((call) => Date.parse(call.dueAt) > now)
        .sort(
            (a, b) =>
                Date.parse(a.dueAt) - Date.parse(b.dueAt) ||
                a.candidateId - b.candidateId,
        );
    const start = (page - 1) * pageSize;
    return {
        items: future.slice(start, start + pageSize),
        totalPages: Math.ceil(future.length / pageSize),
        nextDue: future[0]?.dueAt,
    };
}

export function useScheduledCalls(upcoming: boolean) {
    const { profile } = useServiceSession();
    const [params, setParams] = useSearchParams();
    const requested = Number(params.get('page'));
    const page =
        Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
    const owner = profile?.id;
    const today = useQuery({
        queryKey: ['scheduled-calls', owner, 'today', page],
        queryFn: () =>
            runtime.services.notifications.scheduled({ page, pageSize }),
        enabled: !!owner && !upcoming,
        refetchInterval: 60000,
    });
    const future = useQuery({
        queryKey: [
            'scheduled-calls',
            owner,
            upcoming ? 'upcoming' : 'inactive',
        ],
        queryFn: ({ signal }) =>
            runtime.services.notifications.upcoming(signal),
        enabled: !!owner && upcoming,
        staleTime: (query) => (query.state.data?.kind === 'ok' ? 60000 : 0),
        refetchOnWindowFocus: false,
    });
    const query = upcoming ? future : today;
    const [tick, setNow] = useState(Date.now);
    const upcomingData = useMemo(
        () =>
            upcoming && future.data?.kind === 'ok'
                ? upcomingPage(
                      future.data.data,
                      page,
                      Math.max(tick, future.dataUpdatedAt),
                  )
                : undefined,
        [upcoming, future.data, future.dataUpdatedAt, page, tick],
    );
    const todayData = today.data?.kind === 'ok' ? today.data.data : undefined;
    const data = upcoming ? upcomingData : todayData;
    const nextDue = upcomingData?.nextDue;
    useEffect(() => {
        if (!nextDue) {
            return;
        }
        const delay = Math.max(
            1,
            Math.min(Date.parse(nextDue) - Date.now(), 86400000),
        );
        const timer = window.setTimeout(() => setNow(Date.now()), delay);
        return () => window.clearTimeout(timer);
    }, [nextDue, tick]);
    const missingPage =
        !upcoming && today.data?.kind === 'error' && today.data.status === 404;
    const totalPages = data?.totalPages;
    const view = upcoming ? 'upcoming' : 'calls';
    useEffect(() => {
        if (
            page > 1 &&
            !query.isFetching &&
            (missingPage || (totalPages !== undefined && page > totalPages))
        ) {
            setParams(
                { view, page: String(Math.max(1, totalPages ?? 1)) },
                { replace: true },
            );
        }
    }, [page, query.isFetching, missingPage, totalPages, view, setParams]);
    return {
        data,
        owner,
        page,
        pageSize,
        query,
        onPage: (value: number) => setParams({ view, page: String(value) }),
    };
}
