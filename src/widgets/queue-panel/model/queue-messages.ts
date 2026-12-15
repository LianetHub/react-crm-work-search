import type { QueueViewState } from './types';

export interface QueueResultMessage {
    title: string;
    text: string;
    actionLabel: string;
}

const QUEUE_RESULT_MESSAGES: Partial<
    Record<QueueViewState, QueueResultMessage>
> = {
    empty: {
        title: 'Очередь обработана',
        text: 'Сейчас нет резюме, ожидающих решения. Новые резюме появятся здесь после загрузки.',
        actionLabel: 'Обновить очередь',
    },
    offline: {
        title: 'Нет соединения',
        text: 'Проверьте подключение к сети и повторите загрузку.',
        actionLabel: 'Повторить',
    },
    unavailable: {
        title: 'Очередь пока недоступна на сервере',
        text: 'Обновите список городов и повторите попытку.',
        actionLabel: 'Повторить',
    },
};

const FALLBACK_RESULT_MESSAGE: QueueResultMessage = {
    title: 'Не удалось загрузить резюме',
    text: 'Попробуйте обновить очередь ещё раз.',
    actionLabel: 'Повторить',
};

export function getQueueResultMessage(
    state: QueueViewState,
): QueueResultMessage {
    return QUEUE_RESULT_MESSAGES[state] ?? FALLBACK_RESULT_MESSAGE;
}
