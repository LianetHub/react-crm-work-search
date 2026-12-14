import { useNarrowViewport } from '@/shared/lib/hooks';
import type { QueueLocation } from '@/features/queue';
import { getQueueResultMessage } from '../model';
import type { QueueViewProps } from '../model/view-props';

export function useQueueView({
    state,
    location,
    onChange,
    onRetry,
}: QueueViewProps) {
    const narrow = useNarrowViewport();

    const skipped = location.status === 'skipped';

    const change = (patch: Partial<QueueLocation>) =>
        onChange({ ...location, page: 1, ...patch });

    if (state === 'empty' && location.cityIds?.length) {
        return {
            narrow,
            skipped,
            change,
            resultMessage: {
                title: 'Резюме не найдены',
                text: 'Фильтр учитывает город поиска. Если указан только город проживания, резюме видно в разделе «Все города».',
                actionLabel: 'Показать все города',
            },
            onResultAction: () => change({ cityIds: undefined }),
        };
    }

    const resultMessage =
        state === 'empty' && (location.status !== 'pending' || location.filled)
            ? {
                  title: 'Резюме не найдены',
                  text: 'Измените параметры выборки.',
                  actionLabel: 'Обновить',
              }
            : getQueueResultMessage(state, skipped);

    return { narrow, skipped, change, resultMessage, onResultAction: onRetry };
}
