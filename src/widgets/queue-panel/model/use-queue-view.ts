import { useNarrowViewport } from '@/shared/lib/hooks';
import type { QueueLocation } from '@/features/queue';
import { getQueueResultMessage } from '../model';
import type { QueueViewProps } from '../model/view-props';

export function useQueueView({ state, location, onChange }: QueueViewProps) {
    const narrow = useNarrowViewport();

    const skipped = location.status === 'skipped';

    const change = (patch: Partial<QueueLocation>) =>
        onChange({ ...location, page: 1, ...patch });

    const resultMessage =
        state === 'empty' &&
        (location.status !== 'pending' ||
            location.filled ||
            location.cityIds?.length)
            ? {
                  title: 'Резюме не найдены',
                  text: 'Измените параметры выборки.',
                  actionLabel: 'Обновить',
              }
            : getQueueResultMessage(state, skipped);

    return { narrow, skipped, change, resultMessage };
}
