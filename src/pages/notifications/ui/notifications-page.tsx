import { NotificationsView } from '@/widgets/notifications-feed';
import { useNotificationsPage } from '../model/use-notifications-page';

export function NotificationsPage() {
    const view = useNotificationsPage();

    return <NotificationsView {...view} />;
}
