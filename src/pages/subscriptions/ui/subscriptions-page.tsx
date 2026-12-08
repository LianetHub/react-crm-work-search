import { useNavigate } from 'react-router-dom';
import { SUPPORT_TELEGRAM_URL } from '@/shared/api/settings';
import { SubscriptionsView } from '@/widgets/subscriptions-panel';
import {
  subscriptionsModel,
  useSubscriptions,
  useSubscriptionClock,
} from '@/features/subscriptions';

export function SubscriptionsPage() {
  const navigate = useNavigate();

  const query = useSubscriptions();
  const now = useSubscriptionClock();

  const model = subscriptionsModel(
    query.data?.kind === 'ok' ? query.data.data : [],
    now,
  );

  const state = query.isPending
    ? 'loading'
    : query.isError || query.data?.kind === 'error'
      ? 'error'
      : query.data?.kind === 'unavailable'
        ? 'unavailable'
        : model.state;

  const contact = () => {
    window.open(SUPPORT_TELEGRAM_URL, '_blank', 'noopener,noreferrer');
  };

  return (
    <SubscriptionsView
      {...model}
      state={state}
      onAction={(source) =>
        model.cards.find((c) => c.source === source)?.actionKind === 'contact'
          ? contact()
          : navigate('/app/candidates?source=' + source)
      }
      onContact={contact}
      onRetry={() => void query.refetch()}
    />
  );
}
