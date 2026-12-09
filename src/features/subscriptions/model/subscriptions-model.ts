import type { Source, Subscription } from '@/shared/api/contracts';
import { sourceAccess, subscriptionTiming } from '@/entities/subscription';
import type {
    SubscriptionCardView,
    SubscriptionSummaryView,
    SubscriptionViewState,
} from './types';

export const sourceName = (source: Source) =>
    source === 'work' ? 'Work.ua' : 'Robota.ua';
const dayNoun = (days: number) => {
    if (days === 1) {
        return 'день';
    }
    if (days >= 2 && days <= 4) {
        return 'дня';
    }

    return 'дней';
};
export function subscriptionsModel(subscriptions: Subscription[], now: string) {
    const records = (['work', 'robotaua'] as const).map(
        (source) =>
            subscriptions.find((s) => s.source === source) ?? {
                source,
                state: 'none' as const,
                endsAt: null,
                hasHistory: null,
            },
    );
    const active = records.filter((s) => sourceAccess(s, now) === 'active');
    const history = records.filter((s) => sourceAccess(s, now) === 'history');
    const expiring = active.filter((s) => subscriptionTiming(s, now).expiring);
    const unknown = records.filter((s) => sourceAccess(s, now) === 'unknown');
    const cards: SubscriptionCardView[] = records.map((s) => {
        const access = sourceAccess(s, now);
        const timing = subscriptionTiming(s, now);
        const saved = access === 'history';
        const enabled = access === 'active';
        if (access === 'unknown') {
            return {
                source: s.source,
                label: 'Нет активной подписки',
                tone: 'warning',
                date: timing.date,
                access: 'Доступ к сохранённой базе не указан',
                features: [
                    'Откройте список кандидатов, чтобы проверить доступные резюме.',
                ],
                action: 'Открыть кандидатов',
                primary: false,
                actionKind: 'candidates',
            };
        }

        function getAccess(): string {
            if (saved) {
                return 'Сохранённая база доступна';
            }
            if (enabled) {
                return 'В подписку входит';
            }

            return 'Источник не подключён';
        }

        function getAction(): string {
            if (saved) {
                return 'Открыть сохранённую базу';
            }
            if (enabled && !timing.expiring) {
                return 'Перейти к кандидатам';
            }

            return 'Связаться с администратором';
        }

        function getFeatures() {
            if (saved) {
                return [
                    'Резюме, статусы и личные заметки',
                    'Новые кандидаты не поступают',
                ];
            }
            if (enabled) {
                return [
                    'Резюме, статусы и личные заметки',
                    'Уведомления о новых кандидатах',
                ];
            }

            return ['Для доступа к резюме свяжитесь с администратором.'];
        }

        function getLabel() {
            if (saved || timing.expired) {
                return 'Подписка закончилась';
            }
            if (!enabled) {
                return 'Подписка не подключена';
            }
            if (timing.expiring) {
                if (timing.days === 0) {
                    return 'Последний день';
                }

                return `Осталось ${timing.days} ${dayNoun(timing.days!)}`;
            }

            return 'Подписка активна';
        }

        return {
            source: s.source,
            label: getLabel(),
            tone: enabled && !timing.expiring ? 'success' : 'warning',
            date: timing.date,
            access: getAccess(),
            features: getFeatures(),
            action: getAction(),
            primary: saved || !enabled || timing.expiring,
            history: saved,
            actionKind:
                saved || (enabled && !timing.expiring)
                    ? 'candidates'
                    : 'contact',
        };
    });

    function getSummary(): SubscriptionSummaryView {
        if (unknown.length) {
            return {
                label: active.length
                    ? 'Есть активная подписка'
                    : 'Нет активных подписок',
                detail: active
                    .map((s) => `${sourceName(s.source)} — новые поступления.`)
                    .join(' '),
                hint: 'Отсутствие активной подписки не означает закрытие сохранённой базы. Доступные резюме можно проверить в списке кандидатов.',
            };
        }
        if (history.length) {
            return {
                label: 'Доступ к базе сохранён',
                detail: [
                    ...active.map(
                        (s) => `${sourceName(s.source)} — новые поступления.`,
                    ),
                    ...history.map(
                        (s) => `${sourceName(s.source)} — сохранённая база.`,
                    ),
                ].join(' '),
                hint: `Для возобновления поступлений ${history.map((s) => sourceName(s.source)).join(' и ')} свяжитесь с администратором.`,
                history: true,
            };
        }
        if (active.length === 2) {
            return {
                label: 'Все резюме доступны',
                detail: 'У вас активны подписки на оба источника.',
                hint: 'Об окончании каждой подписки мы сообщим отдельно — за 7 дней до завершения.',
            };
        }

        return {
            label: `Доступен ${active.map((s) => sourceName(s.source)).join(' и ')}`,
            detail: `${records
                .filter((s) => !active.includes(s))
                .map((s) => sourceName(s.source))
                .join(' и ')} пока не подключён.`,
            hint: 'Для подключения другого источника свяжитесь с администратором.',
        };
    }

    const summary: SubscriptionSummaryView = getSummary();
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
                text: `Дата окончания доступа — ${t.date.replace(/\s\d{4}\sг\.$/, '')}. Для продления свяжитесь с администратором.`,
            };
        }),
    ];

    function getState(): SubscriptionViewState {
        if (active.length || history.length || unknown.length) {
            return 'ready';
        }
        if (records.some((s) => subscriptionTiming(s, now).expired)) {
            return 'expired';
        }

        return 'none';
    }

    const state: SubscriptionViewState = getState();

    return { state, cards, summary, warnings };
}
