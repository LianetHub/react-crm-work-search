import type { AutoloadState } from './types';

/** Всплывающие уведомления / статусные сообщения под формой. */
export const AUTOLOAD_NOTICES: Partial<Record<AutoloadState, string>> = {
  invalid:
    'Проверьте возраст: «От» — 14–65, «До» — 29–65. Нижняя граница не больше верхней.',
  duplicate: 'Этот город уже добавлен. Измените настройки существующей строки.',
  saving: 'Сохраняем настройки… Дождитесь завершения.',
  saveerror:
    'Настройки не сохранены. Изменения остались на экране; повторите попытку.',
  partial:
    'Днепр и Львов сохранены. Киев не сохранён — изменения оставлены для повтора.',
  success: 'Настройки сохранены. Они применяются к новым поступлениям.',
  adding: 'Добавляем Харьков… Дождитесь завершения.',
  adderror: 'Не удалось добавить Харьков. Выбор сохранён; повторите попытку.',
  'search-empty': 'Города не найдены. Измените запрос.',
  'search-error':
    'Справочник недоступен. Сохранённые настройки можно редактировать. Повторите поиск позже.',
};

export interface AutoloadResultMessage {
  title: string;
  text: string;
  actionLabel: string;
}

export function getAutoloadResultMessage(
  state: AutoloadState,
  errorMessage?: string,
): AutoloadResultMessage {
  if (state === 'offline') {
    return {
      title: 'Нет соединения',
      text: 'Подключитесь к интернету и повторите загрузку.',
      actionLabel: 'Повторить загрузку',
    };
  }

  if (state === 'unavailable') {
    return {
      title: 'Настройки пока недоступны на сервере',
      text: errorMessage || 'Проверьте соединение и повторите попытку.',
      actionLabel: 'Повторить загрузку',
    };
  }

  return {
    title: 'Не удалось загрузить настройки',
    text: errorMessage || 'Проверьте соединение и повторите попытку.',
    actionLabel: 'Повторить загрузку',
  };
}
