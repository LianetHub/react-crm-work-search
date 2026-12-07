import type { ReviewState } from './types';

export interface ResultMessage {
  title: string;
  text: string;
}

export const ACTION_LABELS: Record<string, string> = {
  'resume.arrived': 'Резюме добавлено в очередь',
  'resume.skip': 'Резюме пропущено для последующей проверки',
  'resume.approve': 'Резюме одобрено',
  'resume.reject': 'Резюме отклонено',
  'resume.autoapprove': 'Точный дубль обработан автоматически',
};

const RESULT_MESSAGES: Partial<Record<ReviewState, ResultMessage>> = {
  automatic: {
    title: 'Резюме обработано автоматически',
    text: 'Найден точный дубль. Исходные сведения обновлены; проверенный телефон, статусы и заметки сохранены.',
  },
  conflict: {
    title: 'Резюме уже обработано',
    text: 'Другой администратор уже принял решение по этому резюме. Обновите очередь, чтобы продолжить.',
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
