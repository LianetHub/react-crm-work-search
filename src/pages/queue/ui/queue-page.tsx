import { PurgeController } from '@/features/queue';
import { QueueView } from '@/widgets/queue-panel';
import { useQueuePage } from '../model/use-queue-page';

export function QueuePage() {
    const { view, purgeKey, clear, setClear, sources, refresh } =
        useQueuePage();

    return (
        <>
            <QueueView {...view} />

            {clear && (
                <PurgeController
                    key={purgeKey}
                    sources={sources}
                    onClose={() => setClear(false)}
                    onDone={refresh}
                />
            )}
        </>
    );
}
