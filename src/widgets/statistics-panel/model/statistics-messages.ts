export type StatisticsViewState =
    | 'ready'
    | 'loading'
    | 'empty'
    | 'error'
    | 'offline'
    | 'unavailable';

export interface StatisticsResultMessage {
    title: string;
    text: string;
    textNarrow: string;
    actionLabel: string;
}

const STATISTICS_RESULT_MESSAGES: Partial<
    Record<StatisticsViewState, StatisticsResultMessage>
> = {
    empty: {
        title: 'За этот период нет событий',
        text: 'За выбранный период не было одобрений. Измените период или источник.',
        textNarrow: 'Выберите другой период или источник.',
        actionLabel: 'Изменить период',
    },
    offline: {
        title: 'Нет соединения',
        text: 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
        textNarrow: 'Проверьте соединение и повторите попытку.',
        actionLabel: 'Повторить загрузку',
    },
    unavailable: {
        title: 'Статистика недоступна',
        text: 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
        textNarrow: 'Проверьте соединение и повторите попытку.',
        actionLabel: 'Повторить загрузку',
    },
};

const FALLBACK_STATISTICS_MESSAGE: StatisticsResultMessage = {
    title: 'Не удалось загрузить статистику',
    text: 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
    textNarrow: 'Проверьте соединение и повторите попытку.',
    actionLabel: 'Повторить загрузку',
};

export function getStatisticsResultMessage(
    state: StatisticsViewState,
): StatisticsResultMessage {
    return STATISTICS_RESULT_MESSAGES[state] ?? FALLBACK_STATISTICS_MESSAGE;
}
