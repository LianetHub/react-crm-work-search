import { useEffect, useState } from 'react';
import { runtime } from '@/app/runtime';
import {
  NotificationsView,
  type NotificationGroupView,
  type NotificationViewState,
} from '@/widgets/notifications-feed';
import { useNotifications } from '@/features/notifications';

export function NotificationsPage() {
  const model = useNotifications();

  const [now, setNow] = useState(
    () => runtime.mock?.now() ?? new Date().toISOString(),
  );

  useEffect(() => {
    if (runtime.mock) {
      return;
    }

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

    const time = valid
      ? `${isToday ? '' : date.toDateString() === yesterday.toDateString() ? 'Вчера, ' : date.toLocaleDateString('ru-RU') + ', '}${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`
      : 'Время не указано';
    group.rows.push({
      id: event.id,
      title: event.title,
      source: event.source === 'work' ? 'Work.ua' : 'Robota.ua',
      time: time + (event.read ? '' : ', Не прочитано'),
      action:
        event.kind === 'subscription'
          ? 'Посмотреть подписку'
          : event.kind === 'callback'
            ? 'Открыть кандидата'
            : event.read
              ? 'Открыть кандидатов'
              : 'Открыть новых кандидатов',
    });
  }
  const state: NotificationViewState = model.feed.isPending
    ? 'loading'
    : model.feed.data?.kind === 'unavailable'
      ? 'unavailable'
      : model.feed.data?.kind !== 'ok'
        ? 'error'
        : model.events.length === 0
          ? 'empty'
          : model.unread && model.count === 0
            ? 'read'
            : 'ready';
  return (
    <NotificationsView
      state={state}
      unread={model.unread}
      count={model.count}
      groups={groups}
      onTab={model.onTab}
      onReadAll={model.readAll}
      onOpen={model.open}
      onRetry={model.retry}
      onCandidates={model.toCandidates}
      pending={model.pending}
      issue={
        model.feed.data?.kind === 'unavailable'
          ? model.feed.data.reason
          : undefined
      }
    />
  );
}
