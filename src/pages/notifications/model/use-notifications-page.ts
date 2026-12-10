import { kyivDate } from '@/shared/lib';
import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import { subscriptionTiming } from '@/entities/subscription';
import type {
    NotificationsViewProps,
    NotificationGroupView,
    NotificationViewState,
} from '@/widgets/notifications-feed';

import { useNotifications } from '@/features/notifications';
import { useSubscriptions } from '@/features/subscriptions';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from 'react-router-dom';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import { useToasts } from '@/shared/ui/toasts';
import type { Source } from '@/shared/api/contracts';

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

    const openIncoming = useCallback(
        async (source: Source) => {
            if (incoming.data?.kind !== 'ok' || ackPending) {
                return;
            }
            setAckPending(true);
            const startRoute = location.key;
            try {
                const result = await runtime.services.notifications.acknowledge(
                    source,
                    incoming.data.data.asOf,
                );
                if (currentRoute.current !== startRoute) {
                    return;
                }
                if (result.kind !== 'ok') {
                    notify({
                        title: 'Не удалось отметить новые резюме',
                        tone: 'danger',
                    });
                    return;
                }
                void cache.invalidateQueries({
                    queryKey: ['notification-counts', profile?.id],
                });
                navigate(`/app/candidates?source=${source}`);
            } catch {
                if (currentRoute.current !== startRoute) {
                    return;
                }
                notify({
                    title: 'Не удалось отметить новые резюме',
                    text: 'Попробуйте позже.',
                    tone: 'danger',
                });
            } finally {
                setAckPending(false);
            }
        },
        [
            incoming.data,
            ackPending,
            location.key,
            notify,
            cache,
            profile,
            navigate,
        ],
    );

    const [now, setNow] = useState(() => new Date().toISOString());

    useEffect(() => {
        const timer = window.setInterval(
            () => setNow(new Date().toISOString()),
            60000,
        );

        return () => window.clearInterval(timer);
    }, []);

    const today = kyivDate(now);

    const yesterday = new Date(now);

    yesterday.setDate(yesterday.getDate() - 1);

    const groups: NotificationGroupView[] = [];

    for (const event of [...model.events]
        .filter((e) => !model.unread || !e.read)
        .sort(
            (a, b) =>
                Date.parse(a.createdAt) - Date.parse(b.createdAt) ||
                a.id.localeCompare(b.id),
        )) {
        const date = new Date(event.createdAt);
        const valid = Number.isFinite(date.getTime());
        const isToday = valid && kyivDate(event.createdAt) === today;
        const label = isToday ? 'Сегодня' : 'Запланированные звонки';

        let group = groups.find((g) => g.label === label);

        if (!group) {
            group = { label, rows: [] };
            groups.push(group);
        }

        function getDatePrefix() {
            if (isToday) {
                return '';
            }
            if (
                kyivDate(event.createdAt) === kyivDate(yesterday.toISOString())
            ) {
                return 'Вчера, ';
            }

            return (
                date.toLocaleDateString('ru-RU', { timeZone: 'Europe/Kyiv' }) +
                ', '
            );
        }

        const time = valid
            ? `${getDatePrefix()}${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Kyiv' })}`
            : 'Время не указано';

        function getNotificationActionLabel(): string {
            if (event.kind === 'subscription') {
                return 'Посмотреть подписку';
            }
            if (event.kind === 'callback') {
                return 'Открыть кандидата';
            }
            if (event.read) {
                return 'Открыть кандидатов';
            }

            return 'Открыть новых кандидатов';
        }

        group.rows.push({
            id: event.id,
            title: event.title,
            source: event.body,
            time: time + (event.read ? '' : ', Не прочитано'),
            action: getNotificationActionLabel(),
        });
    }

    function getState(): NotificationViewState {
        if (model.feed.isPending) {
            return 'loading';
        }
        if (model.feed.data?.kind === 'unavailable') {
            return 'unavailable';
        }
        if (model.feed.data?.kind !== 'ok') {
            return 'error';
        }
        if (model.events.length === 0) {
            return 'empty';
        }
        if (model.unread && model.count === 0) {
            return 'read';
        }

        return 'ready';
    }

    const state: NotificationViewState = getState();
    const notices: NonNullable<NotificationsViewProps['notices']> =
        incoming.data?.kind === 'ok'
            ? incoming.data.data.sources
                  .filter((item) => item.count > 0)
                  .map((item) => ({
                      key: item.source,
                      text: `${item.source === 'work' ? 'Work.ua' : 'Robota.ua'}: новых резюме — ${item.count}`,
                      action: 'Посмотреть',
                      onOpen: () => {
                          void openIncoming(item.source);
                      },
                      pending: ackPending,
                  }))
            : [];
    if (subscriptions.data?.kind === 'ok') {
        for (const item of subscriptions.data.data) {
            if (subscriptionTiming(item, now).expiring) {
                notices.push({
                    key: `subscription-${item.source}`,
                    text: `${item.source === 'work' ? 'Work.ua' : 'Robota.ua'}: подписка заканчивается ${new Date(item.endsAt!).toLocaleDateString('ru-RU', { timeZone: 'Europe/Kyiv' })}`,
                    action: 'Мои подписки',
                    onOpen: () => navigate('/app/subscriptions'),
                });
            }
        }
    }

    return {
        state,
        notices,
        unread: model.unread,
        count: model.count,
        groups,
        onTab: model.onTab,
        page: model.page,
        pageCount: model.pageCount,
        onPage: model.onPage,
        onReadAll: model.readAll,
        onOpen: model.open,
        onRetry: model.retry,
        onCandidates: model.toCandidates,
        pending: model.pending,
        issue:
            model.feed.data?.kind === 'unavailable'
                ? model.feed.data.reason
                : undefined,
    };
}
