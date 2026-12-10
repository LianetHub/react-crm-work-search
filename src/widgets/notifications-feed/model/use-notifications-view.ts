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
            'Нет непрочитанных напоминаний',
            'Напоминание появится за 5 минут до запланированного звонка.',
            'К кандидатам',
        ],
        read: [
            'Все уведомления прочитаны',
            'Непрочитанных напоминаний о звонках нет.',
            'К кандидатам',
        ],
        unavailable: [
            issue ?? 'Лента уведомлений пока недоступна на сервере',
            'Попробуйте загрузить напоминания ещё раз.',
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
