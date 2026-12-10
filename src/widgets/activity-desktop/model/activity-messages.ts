import type { ActivityViewState } from './types';

export interface ActivityResultMessage {
    title: string;
    text: string;
    textNarrow: string;
    actionLabel: string;
}

const ACTIVITY_RESULT_MESSAGES: Partial<
    Record<ActivityViewState, ActivityResultMessage>
> = {
    empty: {
        title: 'События не найдены',
        text: 'За выбранный период нет записей с этим действием.',
        textNarrow: 'За выбранный период нет записей с этим действием.',
        actionLabel: 'Сбросить фильтры',
    },
    offline: {
        title: 'Нет соединения',
        text: 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
        textNarrow: 'Проверьте соединение и повторите попытку.',
        actionLabel: 'Повторить загрузку',
    },
    unavailable: {
        title: 'Журнал недоступен',
        text: 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
        textNarrow: 'Проверьте соединение и повторите попытку.',
        actionLabel: 'Повторить загрузку',
    },
};

const FALLBACK_ACTIVITY_MESSAGE: ActivityResultMessage = {
    title: 'Не удалось загрузить журнал',
    text: 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
    textNarrow: 'Проверьте соединение и повторите попытку.',
    actionLabel: 'Повторить загрузку',
};

export function getActivityResultMessage(
    state: ActivityViewState,
): ActivityResultMessage {
    return ACTIVITY_RESULT_MESSAGES[state] ?? FALLBACK_ACTIVITY_MESSAGE;
}
