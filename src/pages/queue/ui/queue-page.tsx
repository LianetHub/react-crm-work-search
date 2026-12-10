import { QueueView } from '@/widgets/queue-panel';
import { useQueuePage } from '../model/use-queue-page';
export function QueuePage() {
    const { view } = useQueuePage();
    return <QueueView {...view} />;
}
