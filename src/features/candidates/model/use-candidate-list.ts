import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
} from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    candidateUrl,
    parseCandidateLocation,
    type CandidateLocation,
} from '@/app/candidate-location';
import { useServiceSession } from '@/app/hooks';
import { runtime } from '@/app/runtime';
import { useNarrowViewport } from '@/shared/lib/hooks';
import type { CandidateQuery } from '@/shared/api/contracts';
import { useSourceAccess } from '@/features/subscriptions';
import { orderedCandidatePage } from './status-order';
import { usePageLoading } from './use-page-loading';
import { useCandidateCities } from './use-candidate-cities';
import { prefetchCandidate } from './prefetch-candidate';
import { seedCandidateDetails } from './seed-candidate-detail';

export function useCandidateList() {
    const { search } = useLocation();
    const navigate = useNavigate();
    const cache = useQueryClient();
    const narrow = useNarrowViewport();
    const { profile } = useServiceSession();
    const access = useSourceAccess();
    const state = useMemo(() => parseCandidateLocation(search), [search]);
    const previousSelection = useRef(state.selected);
    const latest = useRef(state);
    useLayoutEffect(() => {
        latest.current = state;
    }, [state]);
    const query = useMemo<CandidateQuery>(
        () => ({
            page: state.page,
            ordering: 'newest',
            pageSize: state.pageSize,
            sources: state.source === 'all' ? undefined : [state.source],
            statuses: state.statuses,
            cityIds: state.cityIds,
            ageFrom: state.ageFrom,
            ageTo: state.ageTo,
            gender: state.gender,
        }),
        [state],
    );
    const scope = ['candidates', profile?.id];
    useEffect(() => {
        const previous = previousSelection.current;
        previousSelection.current = state.selected;
        // Refresh only after the router accepts the selection change. A cancelled
        // leave dialog must preserve a row that no longer matches the status filter.
        if (previous !== undefined && previous !== state.selected) {
            void cache.invalidateQueries({
                queryKey: ['candidates', profile?.id, 'list'],
            });
        }
    }, [state.selected, profile?.id, cache]);
    const list = useQuery({
        queryKey: [...scope, 'list', query, access.key],
        queryFn: () =>
            orderedCandidatePage(
                profile?.id,
                query,
                runtime.services.candidates,
            ),
        staleTime: 30_000,
        refetchOnWindowFocus: !state.selected,
        // Retain layout only for pagination within the same account, access and filters.
        placeholderData: (previous, previousQuery) => {
            const old = previousQuery?.queryKey[3] as
                | CandidateQuery
                | undefined;
            const sameFilters =
                old &&
                JSON.stringify({ ...old, page: 0, pageSize: 0 }) ===
                    JSON.stringify({ ...query, page: 0, pageSize: 0 });

            return previousQuery?.queryKey[1] === profile?.id &&
                previousQuery?.queryKey[4] === access.key &&
                sameFilters &&
                previous?.kind === 'ok'
                ? previous
                : undefined;
        },
    });
    const pageSkeleton = usePageLoading(list.isPlaceholderData);
    const initialLoading = usePageLoading(list.isPending, true);
    const unfiltered = { page: 1, pageSize: 1, sources: query.sources };
    const base = useQuery({
        queryKey: [...scope, 'base', unfiltered, access.key],
        queryFn: () => runtime.services.candidates.list(unfiltered),
    });
    const countsQuery = { ...query, statuses: undefined, page: 1, pageSize: 1 };
    const counts = useQuery({
        queryKey: [...scope, 'counts', countsQuery, access.key],
        queryFn: () => runtime.services.candidates.statusCounts(countsQuery),
        staleTime: 60_000,
        refetchOnWindowFocus: false,
    });
    const { cities } = useCandidateCities();
    const page = list.data?.kind === 'ok' ? list.data.data : undefined;
    useEffect(() => {
        if (!profile || !page || list.isPlaceholderData) {
            return;
        }
        seedCandidateDetails(cache, profile.id, page.items);
        let cancelled = false;
        const selectedIndex = page.items.findIndex(
            (item) => item.id === state.selected,
        );
        const nearby = [
            ...page.items.slice(selectedIndex + 1),
            ...page.items.slice(0, Math.max(0, selectedIndex)),
        ]
            .filter((item) => item.id !== state.selected)
            .slice(0, 3);
        // Warm a bounded number of nearby cards; reading does not mark them viewed.
        void (async () => {
            for (const candidate of nearby) {
                if (cancelled) {
                    return;
                }
                await prefetchCandidate(cache, profile.id, candidate);
            }
        })();
        if (state.page < page.totalPages) {
            const nextQuery = { ...query, page: state.page + 1 };
            void cache.prefetchQuery({
                queryKey: [
                    'candidates',
                    profile.id,
                    'list',
                    nextQuery,
                    access.key,
                ],
                queryFn: () =>
                    orderedCandidatePage(
                        profile.id,
                        nextQuery,
                        runtime.services.candidates,
                    ),
                staleTime: 30_000,
            });
        }

        return () => {
            cancelled = true;
        };
    }, [
        profile,
        page,
        list.isPlaceholderData,
        state.selected,
        state.page,
        query,
        access.key,
        cache,
    ]);
    useEffect(() => {
        if (
            !list.isPlaceholderData &&
            page &&
            !state.selected &&
            state.page > Math.max(1, page.totalPages)
        ) {
            navigate(
                candidateUrl({ ...state, page: Math.max(1, page.totalPages) }),
                {
                    replace: true,
                },
            );
        }
    }, [page, state, navigate, list.isPlaceholderData]);
    useEffect(() => {
        if (
            !list.isPlaceholderData &&
            !narrow &&
            !state.selected &&
            page?.items[0]
        ) {
            navigate(candidateUrl({ ...state, selected: page.items[0].id }), {
                replace: true,
            });
        }
    }, [narrow, state, page, navigate, list.isPlaceholderData]);
    const update = useCallback(
        (patch: Partial<CandidateLocation>) => {
            navigate(candidateUrl({ ...latest.current, ...patch }));
        },
        [navigate],
    );
    const filter = useCallback(
        (patch: Partial<CandidateLocation>) =>
            update({ ...patch, page: 1, selected: undefined }),
        [update],
    );
    const open = useCallback(
        (id: number, full = false) => {
            navigate(
                candidateUrl(
                    { ...latest.current, selected: id },
                    full ? id : undefined,
                ),
            );
        },
        [navigate],
    );

    return {
        state,
        page,
        result: list.data,
        pending: list.isPending || initialLoading,
        failed: list.isError,
        changingPage: list.isPlaceholderData || pageSkeleton,
        pageSkeleton,
        baseCount: base.data?.kind === 'ok' ? base.data.data.count : undefined,
        counts: counts.data?.kind === 'ok' ? counts.data.data : undefined,
        countsLoading: counts.isFetching,
        cities,
        update,
        filter,
        retry: () => {
            void list.refetch();
            void base.refetch();
            void counts.refetch();
        },
        open,
    };
}
