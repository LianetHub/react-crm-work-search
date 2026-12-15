import {
    useEffect,
    useEffectEvent,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import {
    candidateUrl,
    parseCandidateLocation,
    type CandidateLocation,
} from '@/app/candidate-location';
import { useServiceSession, useNavigationGuard } from '@/app/hooks';
import { carouselNeighbour } from './carousel-navigation';
import { carouselPageQuery } from './carousel-page-query';
import { useCandidateCard } from './use-candidate-card';
import { prefetchCandidate } from './prefetch-candidate';
import { seedCandidateDetails } from './seed-candidate-detail';
import { usePageLoading } from './use-page-loading';
import { useCandidateCities } from './use-candidate-cities';
import type { CandidateQuery } from '@/shared/api/contracts';
import { useSourceAccess } from '@/features/subscriptions';

export function useCarousel() {
    const location = useLocation();
    const navigate = useNavigate();
    const cache = useQueryClient();
    const guard = useNavigationGuard();
    const { profile } = useServiceSession();
    const access = useSourceAccess();
    const state = useMemo(
        () => parseCandidateLocation(location.search),
        [location.search],
    );
    const end = location.state?.carouselEnd === location.search;
    const card = useCandidateCard(end ? undefined : state.selected);
    const query = useMemo<CandidateQuery>(
        () => ({
            page: state.page,
            pageSize: state.pageSize,
            ordering: 'newest',
            sources: state.source === 'all' ? undefined : [state.source],
            statuses: state.statuses,
            cityIds: state.cityIds,
            ageFrom: state.ageFrom,
            ageTo: state.ageTo,
            gender: state.gender,
        }),
        [state],
    );
    function loadPage(input: CandidateQuery) {
        return cache.fetchQuery(
            carouselPageQuery(profile?.id, access.key, input),
        );
    }
    const list = useQuery({
        ...carouselPageQuery(profile?.id, access.key, query),
        refetchOnWindowFocus: false,
        enabled: !end && Boolean(profile) && !access.loading,
    });
    const { cities } = useCandidateCities();
    const page = list.data?.kind === 'ok' ? list.data.data : undefined;
    const listLoading = usePageLoading(list.isPending && !end, true, 0);
    const [moving, setMoving] = useState(false);
    const [moveFailure, setMoveFailure] = useState<{
        search: string;
        text: string;
    }>();
    const [advance, setAdvance] = useState(false);
    const moveError =
        moveFailure?.search === location.search ? moveFailure.text : '';
    const setMoveError = (text: string) =>
        setMoveFailure({ search: location.search, text });
    const busy = useRef(false);
    const latestSearch = useRef<string | undefined>(location.search);
    const retryDirection = useRef<1 | -1>(1);
    const neighbourIndex =
        page?.items.findIndex((item) => item.id === state.selected) ?? -1;
    const nextCandidate = page?.items[neighbourIndex + 1];
    useEffect(() => {
        if (!end && page) {
            seedCandidateDetails(cache, profile?.id, page.items);
        }
    }, [cache, profile?.id, page, end]);
    useEffect(() => {
        if (!end && nextCandidate && nextCandidate.id !== state.selected) {
            void prefetchCandidate(cache, profile?.id, nextCandidate);
        }
    }, [cache, profile?.id, nextCandidate, state.selected, end]);
    useEffect(() => {
        if (end || !page || page.page >= page.totalPages) {
            return;
        }
        let active = true;
        const nextQuery = { ...query, page: page.page + 1 };
        void cache
            .fetchQuery(carouselPageQuery(profile?.id, access.key, nextQuery))
            .then((result) => {
                if (!active || result.kind !== 'ok') {
                    return;
                }
                seedCandidateDetails(cache, profile?.id, result.data.items);
                const first = result.data.items[0];
                if (first) {
                    return prefetchCandidate(cache, profile?.id, first);
                }
            })
            .catch(() => {
                // Speculative failure is silent; foreground navigation has its own retry.
            });

        return () => {
            active = false;
        };
    }, [cache, profile?.id, query, access.key, page, end]);
    useLayoutEffect(() => {
        latestSearch.current = location.search;
        return () => {
            latestSearch.current = undefined;
        };
    }, [location.search]);
    useEffect(() => {
        if (end || !page) {
            return;
        }
        if (state.page > Math.max(1, page.totalPages)) {
            navigate(
                candidateUrl({ ...state, page: Math.max(1, page.totalPages) }),
                {
                    replace: true,
                },
            );

            return;
        }
        if (!state.selected && page.items[0]) {
            navigate(candidateUrl({ ...state, selected: page.items[0].id }), {
                replace: true,
            });
        }
    }, [state, page, navigate, end]);

    async function move(direction: 1 | -1) {
        if (busy.current || !page || !state.selected) {
            return;
        }
        busy.current = true;
        setMoving(true);
        setMoveError('');
        retryDirection.current = direction;
        const search = location.search;
        try {
            const result = await carouselNeighbour(
                loadPage,
                query,
                page,
                state.selected,
                direction,
            );
            if (latestSearch.current !== search) {
                return;
            }
            if (result.kind !== 'ok') {
                setMoveError(
                    result.kind === 'unavailable'
                        ? 'Переход пока недоступен на сервере'
                        : 'Не удалось загрузить резюме',
                );

                return;
            }
            const next = result.data.candidate;
            if (next) {
                await prefetchCandidate(cache, profile?.id, next);
                if (latestSearch.current !== search) {
                    return;
                }
                navigate(
                    candidateUrl({
                        ...state,
                        page: result.data.page.page,
                        selected: next.id,
                    }),
                );
            } else if (direction === 1) {
                navigate(candidateUrl(state), {
                    state: {
                        carouselEnd: new URL(
                            candidateUrl(state),
                            'http://local',
                        ).search,
                    },
                });
            }
        } catch {
            if (latestSearch.current === search) {
                setMoveError('Не удалось загрузить резюме');
            }
        } finally {
            busy.current = false;
            setMoving(false);
        }
    }
    // Let the cache/draft render settle before navigation consults the shared guard.
    const advanceAfterRender = useEffectEvent(() => {
        setAdvance(false);
        void move(1);
    });
    useEffect(() => {
        if (!advance || card.dirty || card.saving) {
            return;
        }
        const timer = window.setTimeout(() => advanceAfterRender(), 0);

        return () => window.clearTimeout(timer);
    }, [advance, card.dirty, card.saving]);
    const next = () => guard.request(() => void move(1));
    const previous = () => guard.request(() => void move(-1));
    const save = async () => {
        if (await card.saveChanges()) {
            setAdvance(true);
        }
    };
    const toList = () => navigate(candidateUrl({ ...state, view: 'list' }));
    const filter = (patch: CandidateLocation) =>
        navigate(
            candidateUrl({
                ...patch,
                view: 'carousel',
                page: 1,
                selected: undefined,
            }),
        );
    const index =
        page?.items.findIndex((item) => item.id === state.selected) ?? -1;
    const position =
        index >= 0 ? (state.page - 1) * state.pageSize + index + 1 : undefined;

    function resolveListIssue(): string | undefined {
        if (list.data?.kind === 'unavailable') {
            return 'Выборка пока недоступна на сервере';
        }
        if (list.isError || list.data?.kind === 'error') {
            return 'Не удалось загрузить резюме';
        }
        if (state.selected && !card.loading && !card.candidate) {
            return card.issue;
        }

        return undefined;
    }

    return {
        state,
        card,
        page,
        end,
        moving,
        moveError,
        position,
        next,
        previous,
        save,
        toList,
        filter,
        onCleared: () => setAdvance(true),
        cities,
        loading: !end && (list.isPending || listLoading || card.loading),
        issue: moveError || resolveListIssue(),
        retry: () => {
            if (moveError) {
                void move(retryDirection.current);
            } else {
                void list.refetch();
                card.retry();
            }
        },
    };
}
