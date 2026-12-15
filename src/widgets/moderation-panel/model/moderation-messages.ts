import type { ReviewState } from './types';

export interface ResultMessage {
    title: string;
    text: string;
}

const RESULT_MESSAGES: Partial<Record<ReviewState, ResultMessage>> = {
    automatic: {
        title: 'Резюме обработано автоматически',
        text: 'Найден точный дубль. Исходные сведения обновлены; проверенный телефон, статусы и заметки сохранены.',
    },
    conflict: {
        title: 'Резюме уже обработано',
        text: 'Карточка больше не доступна для обработки в этой очереди. При переходе к следующему резюме список обновится.',
    },
    offline: {
        title: 'Нет соединения',
        text: 'Проверьте подключение к сети и повторите загрузку.',
    },
    missing: {
        title: 'Резюме не найдено',
        text: 'Возможно, оно удалено. Вернитесь в очередь, чтобы продолжить.',
    },
    unavailable: {
        title: 'Модерация пока недоступна на сервере',
        text: 'Серверный контракт карточки и атомарного решения ещё не подключён.',
    },
};

const FALLBACK_MESSAGE: ResultMessage = {
    title: 'Не удалось загрузить резюме',
    text: 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
};

export function getModerationMessage(state: ReviewState): ResultMessage {
    return RESULT_MESSAGES[state] ?? FALLBACK_MESSAGE;
}
