import { SubscriptionsView } from '@/widgets/subscriptions-panel';
import { useSubscriptionsPage } from '../model/use-subscriptions-page';

export function SubscriptionsPage() {
    const view = useSubscriptionsPage();

    return <SubscriptionsView {...view} />;
}
