import { PurgeDialog } from './purge-dialog';
import { QueueView } from '@/widgets/queue-panel';
import { useQueuePage } from '../model/use-queue-page';
export function QueuePage() {
    const { view, purging, close } = useQueuePage();
    return (
        <>
            <QueueView {...view} />
            {purging && <PurgeDialog onClose={close} />}
        </>
    );
}
