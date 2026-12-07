import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Shell } from '@/widgets/shell';
import {
  NotificationsView,
  type NotificationViewState,
  type NotificationGroupView,
} from '@/widgets/notifications-feed';
const notificationFixtureGroups: NotificationGroupView[] = [
  {
    label: 'Сегодня',
    rows: [
      {
        id: '1',
        title: 'Днепр, +1 новый кандидат',
        source: 'Work.ua',
        time: '14:32, Не прочитано',
        action: 'Открыть новых кандидатов',
      },
      {
        id: '2',
        title: 'Подписка заканчивается через 7 дней',
        source: 'Work.ua',
        time: '09:00, Не прочитано',
        action: 'Посмотреть подписку',
      },
      {
        id: '3',
        title: 'Киев, +3 новых кандидата',
        source: 'Robota.ua',
        time: '08:45, Не прочитано',
        action: 'Открыть новых кандидатов',
      },
    ],
  },
  {
    label: 'Ранее',
    rows: [
      {
        id: '4',
        title: 'Львов, +2 новых кандидата',
        source: 'Work.ua',
        time: 'Вчера, 16:20',
        action: 'Открыть кандидатов',
      },
      {
        id: '5',
        title: 'Одесса, +1 новый кандидат',
        source: 'Robota.ua',
        time: 'Вчера, 11:10',
        action: 'Открыть кандидатов',
      },
    ],
  },
];
export function NotificationsFixture() {
  const [params] = useSearchParams(),
    scenario = params.get('state') ?? 'ready';
  const state = (
    ['unread', 'pending', 'partial'].includes(scenario) ? 'ready' : scenario
  ) as NotificationViewState;
  const [unread, setUnread] = useState(
    state === 'read' || scenario === 'unread',
  );
  const noop = () => {};
  const count = ['empty', 'read'].includes(state)
    ? 0
    : scenario === 'partial'
      ? 1
      : 3;
  const groups = structuredClone(notificationFixtureGroups);
  if (scenario === 'partial') {
    groups[0]!.rows.slice(0, 2).forEach((row) => {
      row.time = row.time.replace(', Не прочитано', '');
    });
  }
  return (
    <Shell
      activePath="/app/notifications"
      profile={{
        id: '001',
        username: 'figma',
        displayName: 'Алексей',
        role: 'client',
      }}
      avatarLabel="АЛ"
      newCount={count}
      onLogout={noop}
    >
      <NotificationsView
        state={state}
        unread={unread}
        count={count}
        pending={scenario === 'pending'}
        feedback={
          scenario === 'partial'
            ? 'Не все уведомления прочитаны. Повторите действие.'
            : undefined
        }
        groups={unread ? groups.slice(0, 1) : groups}
        onTab={setUnread}
        onReadAll={noop}
        onOpen={noop}
        onRetry={noop}
        onCandidates={noop}
      />
    </Shell>
  );
}
