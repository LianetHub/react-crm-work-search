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
        text: 'Серверный контракт очереди и пропущенных резюме ещё не подключён.',
        actionLabel: 'Повторить',
    },
};

const SKIPPED_EMPTY_MESSAGE: QueueResultMessage = {
    title: 'Нет пропущенных резюме',
    text: 'Пропущенные резюме появятся здесь. Они общие для всех администраторов.',
    actionLabel: 'Обновить очередь',
};

const FALLBACK_RESULT_MESSAGE: QueueResultMessage = {
    title: 'Не удалось загрузить резюме',
    text: 'Попробуйте обновить очередь ещё раз.',
    actionLabel: 'Повторить',
};

export function getQueueResultMessage(
    state: QueueViewState,
    skipped: boolean,
): QueueResultMessage {
    if (state === 'empty' && skipped) {
        return SKIPPED_EMPTY_MESSAGE;
    }

    return QUEUE_RESULT_MESSAGES[state] ?? FALLBACK_RESULT_MESSAGE;
}
