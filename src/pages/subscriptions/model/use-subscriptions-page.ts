import { useNavigate } from 'react-router-dom';
import { SUPPORT_TELEGRAM_URL } from '@/shared/api/settings';
import type { SubscriptionsViewProps } from '@/widgets/subscriptions-panel';
import {
    subscriptionsModel,
    useSubscriptions,
    useSubscriptionClock,
} from '@/features/subscriptions';

export function useSubscriptionsPage(): SubscriptionsViewProps {
    const navigate = useNavigate();

    const query = useSubscriptions();

    const now = useSubscriptionClock();

    const model = subscriptionsModel(
        query.data?.kind === 'ok' ? query.data.data : [],
        now,
    );

    function getState() {
        if (query.isPending) {
            return 'loading';
        }
        if (query.isError || query.data?.kind === 'error') {
            return 'error';
        }
        if (query.data?.kind === 'unavailable') {
            return 'unavailable';
        }

        return model.state;
    }

    const state = getState();

    const contact = () => {
        window.open(SUPPORT_TELEGRAM_URL, '_blank', 'noopener,noreferrer');
    };

    return {
        ...model,
        state,
        onAction: (source) =>
            model.cards.find((c) => c.source === source)?.actionKind ===
            'contact'
                ? contact()
                : navigate('/app/candidates?source=' + source),
        onContact: contact,
        onRetry: () => void query.refetch(),
    };
}
