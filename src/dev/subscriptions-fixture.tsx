import { useSearchParams } from 'react-router-dom';
import { SubscriptionAccessView } from '@/widgets/subscription-access';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { Shell } from '@/widgets/shell';
import {
  SubscriptionsView,
  type SubscriptionCardView,
  type SubscriptionViewState,
} from '@/widgets/subscriptions-panel';
export function SubscriptionsFixture() {
  const narrow = useNarrowViewport();
  const [params] = useSearchParams();
  const scenario = params.get('state') ?? 'ready',
    history = scenario === 'history' || scenario === 'historyall',
    noop = () => {};
  const cards: SubscriptionCardView[] = [
    {
      source: 'work',
      label: history ? 'Подписка закончилась' : 'Осталось 7 дней',
      tone: 'warning',
      date: history ? '03 декабря 2026' : '09 декабря 2026',
      access: history
        ? 'Сохранённая база Work.ua доступна'
        : 'Доступ к резюме Work.ua',
      features: history
        ? [
            'Список и карусель, статусы и личная заметка',
            'Новые кандидаты не поступают',
          ]
        : [
            'Список и карусель, Статусы и личная заметка',
            'Уведомления о новых кандидатах',
          ],
      action: history
        ? 'Открыть сохранённую базу'
        : 'Связаться с администратором',
      primary: true,
      history,
    },
    {
      source: 'robotaua',
      label: 'Подписка активна',
      tone: 'success',
      date: '23 декабря 2026',
      access: 'Доступ к резюме Robota.ua',
      features: [
        'Список и карусель, Статусы и личная заметка',
        'Уведомления о новых кандидатах',
      ],
      action: 'Перейти к кандидатам',
      primary: false,
    },
  ];
  let warning: { title: string; text: string } | undefined = history
    ? {
        title: 'Подписка Work.ua закончилась',
        text: 'Ранее полученные резюме, статусы и заметки доступны. Новые кандидаты Work.ua больше не поступают.',
      }
    : {
        title: 'Work.ua заканчивается через 7 дней',
        text: 'Доступ активен до 09 декабря включительно. Для продления свяжитесь с администратором.',
      };
  let summary = history
    ? {
        label: 'Доступ к базе сохранён',
        detail: 'Robota.ua — новые поступления. Work.ua — сохранённая база.',
        hint: 'Для возобновления поступлений Work.ua свяжитесь с администратором.',
        history: true,
      }
    : {
        label: 'Все резюме доступны',
        detail: 'У вас активны подписки на оба источника.',
        hint: 'Об окончании каждой подписки мы сообщим отдельно — за 7 дней до завершения.',
      };

  if (narrow) {
    cards.forEach((c) => {
      c.features = c.features.map((line) => line.replace('Статусы', 'статусы'));
    });
  }
  if (history && narrow) {
    warning!.text =
      'Ранее полученные резюме, статусы и заметки доступны. Новые кандидаты больше не поступают.';
  }
  if (scenario === 'active' || scenario === 'one') {
    Object.assign(cards[0]!, {
      label: 'Подписка активна',
      tone: 'success',
      action: 'Перейти к кандидатам',
      primary: false,
    });
    warning = undefined;
  }
  if (scenario === 'one') {
    Object.assign(cards[1]!, {
      label: 'Подписка не подключена',
      tone: 'warning',
      date: '—',
      access: 'Источник не подключён',
      features: ['Для доступа к резюме свяжитесь с администратором.'],
      action: 'Связаться с администратором',
      primary: true,
    });
    summary = {
      label: 'Доступен Work.ua',
      detail: 'Robota.ua пока не подключён.',
      hint: 'Для подключения другого источника свяжитесь с администратором.',
    };
  }
  if (scenario === 'historyall') {
    Object.assign(cards[1]!, {
      ...cards[0]!,
      source: 'robotaua',
      access: 'Сохранённая база Robota.ua доступна',
    });
    warning!.title = 'Подписки закончились';
    summary = {
      label: 'Доступ к базе сохранён',
      detail: 'Work.ua и Robota.ua — сохранённая база.',
      hint: 'Для возобновления новых поступлений свяжитесь с администратором.',
      history: true,
    };
  }
  if (scenario === 'access') {
    return (
      <Shell
        sourceAvailability={{ work: false, robotaua: true }}
        activePath="/app/candidates"
        profile={{
          id: '001',
          username: 'figma',
          displayName: 'Алексей',
          role: 'client',
        }}
        avatarLabel="АЛ"
        newCount={3}
        onLogout={noop}
      >
        <SubscriptionAccessView source="work" onSubscriptions={noop} />
      </Shell>
    );
  }
  return (
    <Shell
      sourceAvailability={
        ['none', 'expired'].includes(scenario)
          ? { work: false, robotaua: false }
          : undefined
      }
      activePath="/app/subscriptions"
      profile={{
        id: '001',
        username: 'figma',
        displayName: 'Алексей',
        role: 'client',
      }}
      avatarLabel="АЛ"
      newCount={3}
      onLogout={noop}
    >
      <SubscriptionsView
        state={
          history || scenario === 'active' || scenario === 'one'
            ? 'ready'
            : (scenario as SubscriptionViewState)
        }
        cards={cards}
        warning={warning}
        summary={summary}
        onAction={noop}
        onRetry={noop}
        onContact={noop}
      />
    </Shell>
  );
}
