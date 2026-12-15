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

export function useScheduledCalls() {
    const { profile } = useServiceSession();
    const [params, setParams] = useSearchParams();
    const view = params.get('view');
    const upcoming = view === 'upcoming';
    const requested = Number(params.get('page'));
    const page =
        Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
    const owner = profile?.id;
    const [preview, setPreview] = useState<{
        owner?: string;
        calls: ScheduledCall[];
    }>();
    // Keep observing the same scan when switching notification tabs. Leaving
    // the page or changing accounts still cancels it through Query's signal.
    const future = useQuery({
        queryKey: ['scheduled-calls', owner, 'upcoming'],
        queryFn: ({ signal }) => {
            setPreview(undefined);
            return runtime.services.notifications.upcoming(signal, (calls) => {
                if (!signal.aborted) {
                    setPreview({ owner, calls });
                }
            });
        },
        enabled: !!owner && upcoming,
        staleTime: (query) => (query.state.data?.kind === 'ok' ? 60000 : 0),
        refetchOnWindowFocus: false,
        retry: false,
    });
    const fullSchedule =
        future.data?.kind === 'ok' ? future.data.data : undefined;
    const showPreview = upcoming && !fullSchedule && future.isFetching;
    const todayPage = upcoming ? 1 : page;
    const today = useQuery({
        queryKey: ['scheduled-calls', owner, 'today', todayPage],
        queryFn: () =>
            runtime.services.notifications.scheduled({
                page: todayPage,
                pageSize,
            }),
        enabled: !!owner && (view === 'calls' || showPreview),
        refetchInterval: view === 'calls' ? 60000 : false,
        staleTime: 30000,
    });
    const query = upcoming ? future : today;
    const todayData = today.data?.kind === 'ok' ? today.data.data : undefined;
    const [tick, setNow] = useState(Date.now);
    const upcomingData = useMemo(() => {
        if (!upcoming) {
            return undefined;
        }
        const now = Math.max(tick, future.dataUpdatedAt, today.dataUpdatedAt);
        if (fullSchedule) {
            return upcomingPage(fullSchedule, page, now);
        }
        if (!showPreview || page !== 1) {
            return undefined;
        }
        const calls = new Map<number, ScheduledCall>();
        for (const call of todayData?.items ?? []) {
            calls.set(call.candidateId, call);
        }
        if (preview && preview.owner === owner) {
            for (const call of preview.calls) {
                calls.set(call.candidateId, call);
            }
        }
        const partial = upcomingPage([...calls.values()], page, now);
        // Until all pages are verified we know neither the total nor whether
        // there are no calls. Only render rows we have already found.
        return partial.items.length ? { ...partial, totalPages: 1 } : undefined;
    }, [
        upcoming,
        fullSchedule,
        future.dataUpdatedAt,
        today.dataUpdatedAt,
        showPreview,
        todayData,
        preview,
        owner,
        page,
        tick,
    ]);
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

    useEffect(() => {
        if (
            (view === 'calls' || upcoming) &&
            page > 1 &&
            !query.isFetching &&
            (missingPage || (totalPages !== undefined && page > totalPages))
        ) {
            setParams(
                { view, page: String(Math.max(1, totalPages ?? 1)) },
                { replace: true },
            );
        }
    }, [
        page,
        query.isFetching,
        missingPage,
        totalPages,
        view,
        upcoming,
        setParams,
    ]);
    return {
        data,
        owner,
        page,
        pageSize,
        upcoming,
        loading: query.isFetching || (query.isPending && !query.isPaused),
        refresh: () => void query.refetch(),
        onPage: (value: number) =>
            setParams({
                view: upcoming ? 'upcoming' : 'calls',
                page: String(value),
            }),
    };
}
