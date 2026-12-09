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
            'Уведомлений пока нет',
            'Здесь появятся новые кандидаты, напоминания о перезвоне и окончании подписок.',
            'К кандидатам',
        ],
        read: [
            'Все уведомления прочитаны',
            narrow
                ? 'Предыдущие сообщения доступны в разделе «Все».'
                : 'Новых уведомлений нет. Предыдущие сообщения доступны в разделе «Все».',
            'Показать все',
        ],
        unavailable: [
            issue ?? 'Лента уведомлений пока недоступна на сервере',
            'Раздел и вкладки сохранены. Список событий появится после контракта ленты.',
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
