import { useNarrowViewport } from '@/shared/lib/hooks';
import type { QueueLocation } from '@/features/queue';
import { getQueueResultMessage } from '../model';
import type { QueueViewProps } from '../model/view-props';

export function useQueueView({
    state,
    city,
    location,
    onChange,
    onRetry,
}: QueueViewProps) {
    const narrow = useNarrowViewport();

    const change = (patch: Partial<QueueLocation>) =>
        onChange({ ...location, page: 1, ...patch });

    if (state === 'empty' && city) {
        return {
            narrow,
            change,
            resultMessage: {
                title: 'Резюме не найдены',
                text: 'В этом городе нет резюме для проверки.',
                actionLabel: 'Показать все города',
            },
            onResultAction: () => change({ cityIds: undefined }),
        };
    }

    const resultMessage =
        state === 'empty'
            ? {
                  title: 'Нет включённых городов',
                  text: 'Включите автовыгрузку для нужных городов в разделе «Регионы».',
                  actionLabel: 'Обновить',
              }
            : getQueueResultMessage(state);

    return { narrow, change, resultMessage, onResultAction: onRetry };
}
