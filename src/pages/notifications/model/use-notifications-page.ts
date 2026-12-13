import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import { useNotifications } from '@/features/notifications';
import { useSubscriptions } from '@/features/subscriptions';
import { useToasts } from '@/shared/ui/toasts';
import type { Source } from '@/shared/api/contracts';
import type {
    NotificationsViewProps,
    NotificationViewState,
} from '@/widgets/notifications-feed';
import { buildNotificationRows } from './notification-rows';

export function useNotificationsPage(): NotificationsViewProps {
    const model = useNotifications();
    const { profile } = useServiceSession();
    const navigate = useNavigate();
    const location = useLocation();
    const currentRoute = useRef<string | undefined>(undefined);
    useLayoutEffect(() => {
        currentRoute.current = location.key;
        return () => {
            currentRoute.current = undefined;
        };
    }, [location.key]);
    const cache = useQueryClient();
    const { notify } = useToasts();
    const subscriptions = useSubscriptions();
    const incoming = useQuery({
        queryKey: ['notification-counts', profile?.id],
        queryFn: () => runtime.services.notifications.counts(),
        refetchInterval: 60_000,
        enabled: profile?.role === 'client',
    });
    const [ackPending, setAckPending] = useState(false);
    const ackBusy = useRef(false);
    const counts =
        incoming.data?.kind === 'ok' ? incoming.data.data : undefined;
    const [now, setNow] = useState(() => new Date().toISOString());
    useEffect(() => {
        const timer = window.setInterval(
            () => setNow(new Date().toISOString()),
            60_000,
        );
        return () => window.clearInterval(timer);
    }, []);

    async function acknowledge(sources: Source[], openSource?: Source) {
        if (!counts || !sources.length || ackBusy.current) {
            return;
        }
        ackBusy.current = true;
        setAckPending(true);
        const startRoute = location.key;
        try {
            await cache.cancelQueries({
                queryKey: ['notification-counts', profile?.id],
            });
            const results = await Promise.all(
                sources.map((source) =>
                    runtime.services.notifications.acknowledge(
                        source,
                        counts.asOf,
                    ),
                ),
            );
            void cache.invalidateQueries({
                queryKey: ['notification-counts', profile?.id],
            });
            if (currentRoute.current !== startRoute) {
                return;
            }
            if (results.some((result) => result.kind !== 'ok')) {
                notify({
                    title: 'Не удалось отметить новые резюме',
                    text: 'Попробуйте ещё раз.',
                    tone: 'danger',
                });
            } else if (openSource) {
                navigate(`/app/candidates?source=${openSource}`);
            }
        } catch {
            if (currentRoute.current === startRoute) {
                notify({
                    title: 'Не удалось отметить новые резюме',
                    text: 'Попробуйте позже.',
                    tone: 'danger',
                });
            }
        } finally {
            ackBusy.current = false;
            setAckPending(false);
        }
    }

    const rows = buildNotificationRows({
        calls: model.events,
        counts,
        subscriptions:
            subscriptions.data?.kind === 'ok' ? subscriptions.data.data : [],
        page: model.page,
        now,
    });
    const loading =
        model.feed.isPending || incoming.isPending || subscriptions.isPending;
    const failed = [model.feed, incoming, subscriptions].some(
        (query) =>
            !query.isPending && (query.isError || query.data?.kind !== 'ok'),
    );
    function getState(): NotificationViewState {
        if (rows.length) {
            return 'ready';
        }
        if (loading) {
            return 'loading';
        }
        if (failed) {
            return 'error';
        }
        return 'empty';
    }
    const unreadSources =
        model.page === 1
            ? (counts?.sources ?? [])
                  .filter((item) => item.count > 0 || item.duplicateCount > 0)
                  .map((item) => item.source)
            : [];
    function open(id: string) {
        if (id.startsWith('subscription:')) {
            navigate('/app/subscriptions');
            return;
        }
        const source = unreadSources.find((item) => id === `incoming:${item}`);
        if (source) {
            void acknowledge([source], source);
            return;
        }
        model.open(id);
    }
    return {
        state: getState(),
        unread: true,
        count: model.events.length + unreadSources.length,
        groups: rows.length ? [{ label: '', rows }] : [],
        onTab: model.onTab,
        page: model.page,
        pageCount: model.pageCount,
        onPage: model.onPage,
        onReadAll: () => {
            if (model.pending || ackPending) {
                return;
            }
            if (model.events.length) {
                model.readAll();
            }
            void acknowledge(unreadSources);
        },
        onOpen: open,
        onRetry: () => {
            model.retry();
            void incoming.refetch();
            void subscriptions.refetch();
        },
        onCandidates: model.toCandidates,
        pending: model.pending || ackPending,
        issue: failed ? 'Не удалось загрузить часть уведомлений.' : undefined,
    };
}
