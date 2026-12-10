import type { SubscriptionViewState } from './types';

type SubscriptionResultState = Exclude<
    SubscriptionViewState,
    'ready' | 'loading'
>;

interface SubscriptionMessage {
    title: string;
    text: string;
    actionLabel: string;
    retry: boolean;
}

const SUBSCRIPTION_MESSAGES: Record<
    SubscriptionResultState,
    SubscriptionMessage
> = {
    error: {
        title: 'Не удалось загрузить подписки',
        text: 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
        actionLabel: 'Повторить загрузку',
        retry: true,
    },
    none: {
        title: 'Нет активных подписок',
        text: 'Для доступа к резюме Work.ua или Robota.ua свяжитесь с администратором.',
        actionLabel: 'Связаться с администратором',
        retry: false,
    },
    expired: {
        title: 'Срок подписки закончился',
        text: 'Подписки Work.ua и Robota.ua закончились. Для восстановления доступа свяжитесь с администратором.',
        actionLabel: 'Продлить подписку',
        retry: false,
    },
    unavailable: {
        title: 'Подписки пока недоступны на сервере',
        text: 'Сведения о сроках и доступе не получены.',
        actionLabel: 'Повторить загрузку',
        retry: true,
    },
};

export function subscriptionMessage(
    state: SubscriptionResultState,
    narrow: boolean,
): SubscriptionMessage {
    const message = SUBSCRIPTION_MESSAGES[state];

    if (narrow && state === 'expired') {
        return {
            ...message,
            text: 'Подписки закончились. Для восстановления доступа свяжитесь с администратором.',
        };
    }

    return message;
}
