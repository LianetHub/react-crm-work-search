import { PublishedResumeView } from '@/widgets/import-panel';
import { ModerationView, RejectDialog } from '@/widgets/moderation-panel';
import { useModerationPage } from '../model/use-moderation-page';

export function ModerationPage({ id }: { id: number }) {
    const { view, rejection, publishedReview, onPublishedBack } =
        useModerationPage({ id });

    if (publishedReview) {
        return (
            <PublishedResumeView
                review={publishedReview}
                onBack={onPublishedBack}
            />
        );
    }

    return (
        <>
            <ModerationView {...view} />

            {rejection && <RejectDialog {...rejection} />}
        </>
    );
}
