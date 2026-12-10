import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import { candidateUrl, parseCandidateLocation } from '@/app/candidate-location';
import type { Notification, Page, Result } from '@/shared/api/contracts';
import { useToasts } from '@/shared/ui/toasts';

export function useNotificationFeed(page = 1, announce = false) {
    const { profile } = useServiceSession();
    const { notify } = useToasts();
    const seen = useRef<{ owner?: string; keys: Set<string>; count: number }>({
        keys: new Set(),
        count: 0,
    });

    const query = useQuery({
        queryKey: ['notification-events', profile?.id, page],
        queryFn: () =>
            runtime.services.notifications.list({ page, pageSize: 9 }),
        enabled: profile?.role === 'client',
        refetchOnWindowFocus: true,
        refetchInterval: 60_000,
        refetchIntervalInBackground: false,
    });
    useEffect(() => {
        if (!announce || query.data?.kind !== 'ok') {
            return;
        }
        if (seen.current.owner !== profile?.id) {
            seen.current = { owner: profile?.id, keys: new Set(), count: 0 };
        }
        const fresh = query.data.data.items.filter(
            (item) => !seen.current.keys.has(`${item.id}:${item.dueAt}`),
        );
        for (const item of fresh) {
            seen.current.keys.add(`${item.id}:${item.dueAt}`);
        }
        const countIncreased = query.data.data.count > seen.current.count;
        seen.current.count = query.data.data.count;
        if (fresh.length || countIncreased) {
            notify({
                title: 'Пора связаться с кандидатом',
                text:
                    fresh.length === 1
                        ? fresh[0].title
                        : `Непрочитанных напоминаний: ${query.data.data.count}`,
                tone: 'warning',
                duration: 5000,
            });
        }
    }, [announce, query.data, profile?.id, notify]);
    return query;
}
export function notificationTarget(event: Notification) {
    if (event.kind === 'subscription') {
        return '/app/subscriptions';
    }

    if (event.kind === 'callback' && event.candidateId) {
        return candidateUrl(
            {
                ...parseCandidateLocation(''),
                source: event.source ?? 'all',
                city: event.city,
                statuses: [],
            },
            event.candidateId,
        );
    }

    return candidateUrl({
        ...parseCandidateLocation(''),
        source: event.source ?? 'all',
        city: event.city,
        statuses: event.read ? [] : ['new'],
    });
}
export function useNotifications() {
    const { notify } = useToasts();
    const [params, setParams] = useSearchParams();
    const requestedPage = Number(params.get('page'));
    const page =
        Number.isSafeInteger(requestedPage) && requestedPage > 0
            ? requestedPage
            : 1;
    const feed = useNotificationFeed(page);
    const cache = useQueryClient();
    const { profile } = useServiceSession();
    const location = useLocation();
    const navigate = useNavigate();
    const unread = true;
    const [pending, setPending] = useState(false);
    const busy = useRef(false);
    const active = useRef(true);
    const route = useRef(location.key);
    useLayoutEffect(() => {
        route.current = location.key;
    }, [location.key]);
    useEffect(() => {
        active.current = true;

        return () => {
            active.current = false;
        };
    }, []);
    const events = feed.data?.kind === 'ok' ? feed.data.data.items : [];
    useEffect(() => {
        if (
            page > 1 &&
            feed.data?.kind === 'error' &&
            feed.data.status === 404
        ) {
            setParams({}, { replace: true });
            return;
        }
        if (
            feed.data?.kind === 'ok' &&
            page > Math.max(1, feed.data.data.totalPages)
        ) {
            setParams(
                { page: String(Math.max(1, feed.data.data.totalPages)) },
                { replace: true },
            );
        }
    }, [feed.data, page, setParams]);

    async function read(ids: string[], target?: string) {
        if (busy.current) {
            return;
        }
        busy.current = true;
        setPending(true);
        const startRoute = route.current;
        const owner = profile?.id;
        await cache.cancelQueries({ queryKey: ['notification-events', owner] });
        const results = await Promise.all(
            ids.map(async (id) => {
                try {
                    const result =
                        await runtime.services.notifications.markRead(id);
                    if (result.kind !== 'ok') {
                        return id;
                    }
                    cache.setQueryData<Result<Page<Notification>>>(
                        ['notification-events', owner, page],
                        (current) =>
                            current?.kind === 'ok' &&
                            current.data.items.some((item) => item.id === id)
                                ? {
                                      kind: 'ok',
                                      data: {
                                          ...current.data,
                                          count: Math.max(
                                              0,
                                              current.data.count - 1,
                                          ),
                                          totalPages: Math.max(
                                              1,
                                              Math.ceil(
                                                  (current.data.count - 1) / 9,
                                              ),
                                          ),
                                          items: current.data.items.filter(
                                              (e) => e.id !== id,
                                          ),
                                      },
                                  }
                                : current,
                    );

                    return null;
                } catch {
                    return id;
                }
            }),
        );
        const errors = results.filter((id): id is string => id !== null);
        void cache.invalidateQueries({
            queryKey: ['notification-events', owner],
        });
        void cache.invalidateQueries({
            queryKey: ['candidates', owner, 'call'],
        });
        busy.current = false;
        if (!active.current) {
            return;
        }
        setPending(false);
        if (errors.length) {
            notify({
                title: 'Не все уведомления прочитаны',
                text: 'Повторите действие.',
                tone: 'danger',
                action: {
                    label: 'Повторить',
                    run: () => void read(errors, target),
                },
            });
        } else if (target && route.current === startRoute) {
            navigate(target);
        }
    }

    function open(id: string) {
        const event = events.find((e) => e.id === id);
        if (!event) {
            return;
        }
        const target = notificationTarget(event);
        if (event.read) {
            navigate(target);
        } else {
            void read([id], target);
        }
    }

    return {
        feed,
        events,
        unread,
        count: feed.data?.kind === 'ok' ? feed.data.data.count : undefined,
        pending,
        onTab: () => {},
        page,
        pageCount: feed.data?.kind === 'ok' ? feed.data.data.totalPages : 1,
        onPage: (next: number) =>
            setParams(next > 1 ? { page: String(next) } : {}),
        open,
        readAll: () => {
            void read(events.map((e) => e.id));
        },
        retry: () => void feed.refetch(),
        toCandidates: () => navigate('/app/candidates?source=all'),
    };
}
