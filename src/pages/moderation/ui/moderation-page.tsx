import { PublishedResumeView } from '@/widgets/import-panel';
import { ModerationView, RejectDialog } from '@/widgets/moderation-panel';
import { useModerationPage } from '../model/use-moderation-page';

import { Dialog } from '@/shared/ui/dialog';
import { ResumeEdit } from './resume-edit';
export function ModerationPage({ id }: { id: number }) {
    const {
        view,
        rejection,
        publishedReview,
        onPublishedBack,
        fromQueue,
        editing,
        onSaved,
        closeEdit,
        deleting,
        closeDelete,
        confirmDelete,
    } = useModerationPage({ id });
    return (
        <>
            {publishedReview ? (
                <PublishedResumeView
                    review={publishedReview}
                    fromQueue={fromQueue}
                    onEdit={view.onEdit}
                    onBack={fromQueue ? view.onBack : onPublishedBack}
                />
            ) : (
                <ModerationView {...view} />
            )}
            {rejection && <RejectDialog {...rejection} />}
            {editing && view.review && (
                <ResumeEdit
                    candidate={view.review.candidate}
                    onSaved={onSaved}
                    onClose={closeEdit}
                />
            )}
            {deleting && (
                <Dialog
                    title={`Удалить резюме № ${id}?`}
                    text="Резюме будет удалено без возможности восстановления. Чтобы оставить его в корзине, выберите «Отклонить»."
                    cancelLabel="Отмена"
                    confirmLabel="Удалить навсегда"
                    confirmVariant="danger"
                    onClose={closeDelete}
                    onConfirm={confirmDelete}
                />
            )}
        </>
    );
}
