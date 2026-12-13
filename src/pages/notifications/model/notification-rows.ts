import { subscriptionTiming } from '@/entities/subscription';
import type {
    NewCounts,
    Notification,
    Source,
    Subscription,
} from '@/shared/api/contracts';
import type { NotificationRowView } from '@/widgets/notifications-feed';

interface NotificationRowsInput {
    calls: Notification[];
    counts?: NewCounts;
    subscriptions: Subscription[];
    page: number;
    now: string;
}

const sourceLabel = (source: Source) =>
    source === 'work' ? 'Work.ua' : 'Robota.ua';

export function buildNotificationRows({
    calls,
    counts,
    subscriptions,
    page,
    now,
}: NotificationRowsInput): NotificationRowView[] {
    const rows: NotificationRowView[] = [];
    if (page === 1) {
        for (const item of counts?.sources ?? []) {
            if (item.count > 0 || item.duplicateCount > 0) {
                rows.push({
                    id: `incoming:${item.source}`,
                    title:
                        `Новые кандидаты: ${item.count}` +
                        (item.duplicateCount
                            ? ` · Повторные: ${item.duplicateCount}`
                            : ''),
                    source: [
                        sourceLabel(item.source),
                        ...(item.cities ?? [])
                            .filter((city) => city.count || city.duplicateCount)
                            .map(
                                (city) =>
                                    `${city.city || 'Без города'} — новых ${city.count}, повторных ${city.duplicateCount ?? 0}`,
                            ),
                    ].join(' · '),
                    // as_of is a read checkpoint, not an event creation date.
                    time: 'Не прочитано',
                    action: 'Посмотреть',
                });
            }
        }
        for (const item of subscriptions) {
            const timing = subscriptionTiming(item, now);
            if (timing.expiring) {
                rows.push({
                    id: `subscription:${item.source}`,
                    title: 'Подписка скоро закончится',
                    source: sourceLabel(item.source),
                    time: `До ${timing.date}`,
                    action: 'Мои подписки',
                });
            }
        }
    }
    for (const event of calls) {
        rows.push({
            id: event.id,
            title: `Перезвон: ${event.title}`,
            source: event.body,
            time: new Date(event.dueAt ?? event.createdAt).toLocaleString(
                'ru-RU',
                {
                    timeZone: 'Europe/Kyiv',
                    day: 'numeric',
                    month: 'long',
                    hour: '2-digit',
                    minute: '2-digit',
                },
            ),
            action: 'Открыть кандидата',
        });
    }
    return rows;
}
