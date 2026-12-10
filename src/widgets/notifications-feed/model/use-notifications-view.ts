import { useNarrowViewport } from '@/shared/lib/hooks';
import type { NotificationsViewProps } from '../model/types';

export function useNotificationsView({
    state,
    onTab,
    onRetry,
    onCandidates,
    issue,
}: NotificationsViewProps) {
    const narrow = useNarrowViewport();

    const blocked = state === 'error' || state === 'unavailable';

    const messages = {
        empty: [
            'Новых уведомлений нет',
            'Здесь появятся новые кандидаты, события подписок и напоминания.',
            'К кандидатам',
        ],
        read: [
            'Все уведомления прочитаны',
            'Новых событий пока нет.',
            'К кандидатам',
        ],
        unavailable: [
            issue ?? 'Лента уведомлений пока недоступна на сервере',
            'Попробуйте загрузить уведомления ещё раз.',
            'Повторить загрузку',
        ],
        error: [
            issue ?? 'Не удалось загрузить уведомления',
            'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
            'Повторить загрузку',
        ],
    };

    function getResultAction() {
        if (blocked) {
            return onRetry;
        }
        if (state === 'read') {
            return () => onTab(false);
        }

        return onCandidates;
    }

    return { narrow, blocked, messages, getResultAction };
}
