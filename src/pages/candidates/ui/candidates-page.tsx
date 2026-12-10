import { CandidateNotices } from '@/features/candidates';
import { CandidatePreviewPanel } from '@/widgets/candidate-preview';
import { CandidateClearDialog } from '@/widgets/candidate-card';
import { useCandidatesPage } from '../model/use-candidates-page';
import { CandidateListView } from './candidate-list-view';

export { CandidateListView } from './candidate-list-view';

export type { CandidateListViewProps } from '../model/candidate-list-types';

export type { ListState } from '../model/types';

export function CandidatesPage() {
    const { model, narrow, previewId, card, status } = useCandidatesPage();

    return (
        <>
            <CandidateListView
                state={model.state}
                page={model.page}
                status={status}
                changingPage={model.changingPage}
                pageSkeleton={model.pageSkeleton}
                cities={model.cities}
                counts={model.counts}
                countsLoading={model.countsLoading}
                onUpdate={model.update}
                onFilter={model.filter}
                onOpen={model.open}
                onRetry={model.retry}
                notices={
                    <CandidateNotices
                        cities={model.cities}
                        onFilter={model.filter}
                    />
                }
                preview={
                    !narrow && previewId !== undefined ? (
                        <CandidatePreviewPanel
                            model={card}
                            cities={model.cities}
                            onFull={() => model.open(previewId, true)}
                        />
                    ) : undefined
                }
            />
            <CandidateClearDialog model={card} />
        </>
    );
}
