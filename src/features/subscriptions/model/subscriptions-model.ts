import type { Source, Subscription } from '@/shared/api/contracts';
import { sourceAccess, subscriptionTiming } from '@/entities/subscription';
import type {
  SubscriptionCardView,
  SubscriptionSummaryView,
  SubscriptionViewState,
} from '@/widgets/subscriptions-panel';
export const sourceName = (source: Source) =>
  source === 'work' ? 'Work.ua' : 'Robota.ua';
const dayNoun = (days: number) =>
  days === 1 ? 'день' : days >= 2 && days <= 4 ? 'дня' : 'дней';
export function subscriptionsModel(subscriptions: Subscription[], now: string) {
  const records = (['work', 'robotaua'] as const).map(
    (source) =>
      subscriptions.find((s) => s.source === source) ?? {
        source,
        state: 'none' as const,
        endsAt: null,
        hasHistory: false,
      },
  );
  const active = records.filter((s) => sourceAccess(s, now) === 'active'),
    history = records.filter((s) => sourceAccess(s, now) === 'history');
  const expiring = active.filter((s) => subscriptionTiming(s, now).expiring);
  const cards: SubscriptionCardView[] = records.map((s) => {
    const access = sourceAccess(s, now),
      timing = subscriptionTiming(s, now),
      name = sourceName(s.source),
      saved = access === 'history',
      enabled = access === 'active';
    return {
      source: s.source,
      label:
        saved || timing.expired
          ? 'Подписка закончилась'
          : !enabled
            ? 'Подписка не подключена'
            : timing.expiring
              ? timing.days === 0
                ? 'Последний день'
                : `Осталось ${timing.days} ${dayNoun(timing.days!)}`
              : 'Подписка активна',
      tone: enabled && !timing.expiring ? 'success' : 'warning',
      date: timing.date,
      access: saved
        ? `Сохранённая база ${name} доступна`
        : enabled
          ? `Доступ к резюме ${name}`
          : 'Источник не подключён',
      features: saved
        ? [
            'Список и карусель, статусы и личная заметка',
            'Новые кандидаты не поступают',
          ]
        : enabled
          ? [
              'Список и карусель, статусы и личная заметка',
              'Уведомления о новых кандидатах',
            ]
          : ['Для доступа к резюме свяжитесь с администратором.'],
      action: saved
        ? 'Открыть сохранённую базу'
        : enabled && !timing.expiring
          ? 'Перейти к кандидатам'
          : 'Связаться с администратором',
      primary: saved || !enabled || timing.expiring,
      history: saved,
      actionKind:
        saved || (enabled && !timing.expiring) ? 'candidates' : 'contact',
    };
  });
  const summary: SubscriptionSummaryView = history.length
    ? {
        label: 'Доступ к базе сохранён',
        detail: [
          ...active.map((s) => `${sourceName(s.source)} — новые поступления.`),
          ...history.map((s) => `${sourceName(s.source)} — сохранённая база.`),
        ].join(' '),
        hint: `Для возобновления поступлений ${history.map((s) => sourceName(s.source)).join(' и ')} свяжитесь с администратором.`,
        history: true,
      }
    : active.length === 2
      ? {
          label: 'Все резюме доступны',
          detail: 'У вас активны подписки на оба источника.',
          hint: 'Об окончании каждой подписки мы сообщим отдельно — за 7 дней до завершения.',
        }
      : {
          label: `Доступен ${active.map((s) => sourceName(s.source)).join(' и ')}`,
          detail: `${records
            .filter((s) => !active.includes(s))
            .map((s) => sourceName(s.source))
            .join(' и ')} пока не подключён.`,
          hint: 'Для подключения другого источника свяжитесь с администратором.',
        };
  const warnings = [
    ...history.map((s) => ({
      title: `Подписка ${sourceName(s.source)} закончилась`,
      text: `Ранее полученные резюме, статусы и заметки доступны. Новые кандидаты ${sourceName(s.source)} больше не поступают.`,
    })),
    ...expiring.map((s) => {
      const t = subscriptionTiming(s, now);
      return {
        title:
          t.days === 0
            ? `Подписка ${sourceName(s.source)} заканчивается сегодня`
            : `${sourceName(s.source)} заканчивается через ${t.days} ${dayNoun(t.days!)}`,
        text: `Доступ активен до ${t.date.replace(/ \d{4}$/, '')} включительно. Для продления свяжитесь с администратором.`,
      };
    }),
  ];
  const state: SubscriptionViewState =
    active.length || history.length
      ? 'ready'
      : records.some((s) => subscriptionTiming(s, now).expired)
        ? 'expired'
        : 'none';
  return { state, cards, summary, warnings };
}
