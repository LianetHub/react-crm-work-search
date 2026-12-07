import { useNavigate } from 'react-router-dom';
import { useSupportContact } from '@/features/settings';
import { useServiceSession } from '@/app/use-service-session';
import { supportAddress } from '@/shared/api/settings';
import { useToasts } from '@/shared/ui/toasts';
import { SubscriptionsView } from '@/widgets/subscriptions-panel';
import {
  subscriptionsModel,
  useSubscriptions,
  useSubscriptionClock,
} from '@/features/subscriptions';

export function SubscriptionsPage() {
  const { profile } = useServiceSession();
  const support = useSupportContact(profile?.id);
  const { notify } = useToasts();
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
    const saved =
      support.data?.kind === 'ok' ? support.data.data.contact : null;
    const url = saved && supportAddress(saved.address);
    if (url) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      notify({
        title:
          support.data?.kind === 'ok'
            ? 'Контакт поддержки ещё не настроен'
            : 'Контакт поддержки пока недоступен',
        tone: 'danger',
      });
    }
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
