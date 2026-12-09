import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import { candidateUrl, parseCandidateLocation } from '@/app/candidate-location';
import type { Notification, Result } from '@/shared/api/contracts';
import { useToasts } from '@/shared/ui/toasts';

export function useNotificationFeed() {
    const { profile } = useServiceSession();

    return useQuery({
        queryKey: ['notification-events', profile?.id],
        queryFn: () => runtime.services.notifications.list(),
        enabled: profile?.role === 'client',
        refetchOnWindowFocus: true,
    });
}
export function notificationTarget(event: Notification) {
    if (event.kind === 'subscription') {
        return '/app/subscriptions';
    }

    if (event.kind === 'callback' && event.candidateId) {
        return candidateUrl(
            {
                ...parseCandidateLocation(''),
                source: event.source,
                city: event.city,
                statuses: [],
            },
            event.candidateId,
        );
    }

    return candidateUrl({
        ...parseCandidateLocation(''),
        source: event.source,
        city: event.city,
        statuses: event.read ? [] : ['new'],
    });
}
export function useNotifications() {
    const { notify } = useToasts();
    const feed = useNotificationFeed();
    const cache = useQueryClient();
    const { profile } = useServiceSession();
    const location = useLocation();
    const navigate = useNavigate();
    const [params, setParams] = useSearchParams();
    const unread = params.get('tab') === 'unread';
    const [pending, setPending] = useState(false);
    const [failed, setFailed] = useState<{ ids: string[]; target?: string }>();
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
    const events = feed.data?.kind === 'ok' ? feed.data.data : [];

    async function read(ids: string[], target?: string) {
        if (busy.current) {
            return;
        }
        busy.current = true;
        setPending(true);
        setFailed(undefined);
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
                    cache.setQueryData<Result<Notification[]>>(
                        ['notification-events', owner],
                        (current) =>
                            current?.kind === 'ok'
                                ? {
                                      kind: 'ok',
                                      data: current.data.map((e) =>
                                          e.id === id
                                              ? { ...e, read: true }
                                              : e,
                                      ),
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
        busy.current = false;
        if (!active.current) {
            return;
        }
        setPending(false);
        if (errors.length) {
            setFailed({ ids: errors, target });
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
        count:
            feed.data?.kind === 'ok'
                ? events.filter((e) => !e.read).length
                : undefined,
        pending,
        onTab: (value: boolean) => setParams(value ? { tab: 'unread' } : {}),
        open,
        readAll: () => {
            const ids =
                failed?.ids ?? events.filter((e) => !e.read).map((e) => e.id);
            void read(ids, failed?.target);
        },
        retry: () => void feed.refetch(),
        toCandidates: () => navigate('/app/candidates?source=all'),
    };
}
