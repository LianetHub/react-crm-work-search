import { useEffect, useState } from 'react';
import type {
    NotificationsViewProps,
    NotificationGroupView,
    NotificationViewState,
} from '@/widgets/notifications-feed';

import { useNotifications } from '@/features/notifications';

export function useNotificationsPage(): NotificationsViewProps {
    const model = useNotifications();

    const [now, setNow] = useState(() => new Date().toISOString());

    useEffect(() => {
        const timer = window.setInterval(
            () => setNow(new Date().toISOString()),
            60000,
        );

        return () => window.clearInterval(timer);
    }, []);

    const today = new Date(now).toDateString();

    const yesterday = new Date(now);

    yesterday.setDate(yesterday.getDate() - 1);

    const groups: NotificationGroupView[] = [];

    for (const event of [...model.events]
        .filter((e) => !model.unread || !e.read)
        .sort(
            (a, b) =>
                Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
                a.id.localeCompare(b.id),
        )) {
        const date = new Date(event.createdAt);
        const valid = Number.isFinite(date.getTime());
        const isToday = valid && date.toDateString() === today;
        const label = isToday ? 'Сегодня' : 'Ранее';

        let group = groups.find((g) => g.label === label);

        if (!group) {
            group = { label, rows: [] };
            groups.push(group);
        }

        function getDatePrefix() {
            if (isToday) {
                return '';
            }
            if (date.toDateString() === yesterday.toDateString()) {
                return 'Вчера, ';
            }

            return date.toLocaleDateString('ru-RU') + ', ';
        }

        const time = valid
            ? `${getDatePrefix()}${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`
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
            source: event.source === 'work' ? 'Work.ua' : 'Robota.ua',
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

    return {
        state,
        unread: model.unread,
        count: model.count,
        groups,
        onTab: model.onTab,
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
