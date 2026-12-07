import type { ImportState } from './types';

export interface ImportResultMessage {
  title: string;
  text: string;
  actionLabel: string;
}

/** Контексту candidateName и sourceName нужны только для 'duplicate' и 'success'. */
export function getImportResultMessage(
  state: ImportState,
  candidateName: string | undefined,
  sourceName: string | undefined,
  errorText: string | undefined,
): ImportResultMessage {
  if (state === 'duplicate') {
    return {
      title: 'Резюме уже есть в базе',
      text: `Нашли существующее резюме ${candidateName || 'кандидата'} из ${sourceName || 'источника'}. Откройте его, чтобы проверить данные.`,
      actionLabel: 'Открыть существующее',
    };
  }

  if (state === 'success') {
    return {
      title: 'Резюме добавлено',
      text: `Резюме ${candidateName || 'кандидата'} сохранено в базе. Действие записано в историю.`,
      actionLabel: 'Открыть резюме',
    };
  }

  if (state === 'offline') {
    return {
      title: 'Нет соединения',
      text: 'Проверьте интернет и повторите загрузку. Ссылка сохранена.',
      actionLabel: 'Повторить загрузку',
    };
  }

  if (state === 'notfound') {
    return {
      title: 'Резюме не найдено',
      text: 'Проверьте ссылку. Возможно, резюме удалено или скрыто на площадке.',
      actionLabel: 'Проверить ссылку',
    };
  }

  if (state === 'unavailable') {
    return {
      title: 'Импорт пока недоступен на сервере',
      text: errorText || 'Предпросмотр и подтверждение ещё не подключены.',
      actionLabel: 'Повторить загрузку',
    };
  }

  return {
    title: 'Не удалось загрузить резюме',
    text: 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
    actionLabel: 'Повторить загрузку',
  };
}
