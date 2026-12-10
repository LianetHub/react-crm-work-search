import {
    CandidateCard,
    CandidateCardFeedback,
    CandidateClearDialog,
} from '@/widgets/candidate-card';
import { CandidateFilters } from '@/features/candidates';
import styles from './carousel.module.scss';
import { useCarouselPage } from '../model/use-carousel-page';
import { CarouselHeader } from './carousel-header';
import { CarouselNavigation } from './carousel-navigation';
import { CarouselResult } from './carousel-result';

export { CarouselResult } from './carousel-result';

export { CarouselNavigation } from './carousel-navigation';

export { CarouselHeader } from './carousel-header';

export type { CarouselState } from '../model/types';

export function CarouselPage() {
    const {
        model,
        card,
        narrow,
        filters,
        setFilters,
        showSkeleton,
        source,
        status,
        state,
        count,
        candidate,
        selectedCity,
        getResultAction,
    } = useCarouselPage();

    const header = (
        <CarouselHeader
            source={source}
            status={status}
            count={count}
            state={state}
            onList={model.toList}
            onFilter={() => setFilters(true)}
        />
    );

    return (
        <>
            {state === 'ready' && candidate ? (
                <CandidateCard
                    key={candidate.id}
                    loadingNext={model.moving}
                    showSkeleton={showSkeleton}
                    variant="carousel"
                    header={header}
                    context={`Источник ${source}, статус ${status}${model.state.city ? `, город ${selectedCity}` : ''}`}
                    footer={
                        <>
                            {narrow && card.hasFeedback && (
                                <div
                                    className={`crm-element crm-layout ${styles.feedback}`}
                                >
                                    <CandidateCardFeedback model={card} />
                                </div>
                            )}
                            <CarouselNavigation
                                position={model.position}
                                count={count ?? 0}
                                onPrevious={model.previous}
                                onNext={model.next}
                                busy={
                                    model.moving || showSkeleton || card.saving
                                }
                            />
                        </>
                    }
                    candidate={candidate}
                    city={
                        model.cities.find(
                            (c) => c.residenceCity === candidate.city,
                        )?.label ??
                        candidate.city ??
                        ''
                    }
                    status={card.status}
                    statusPending={card.statusPending}
                    note={card.value}
                    noteDisabled={!card.noteReady}
                    saveDisabled={card.saveDisabled}
                    saving={card.saving}
                    onStatus={card.onStatus}
                    onNote={card.onNote}
                    onSave={() => void model.save().catch(() => {})}
                    onCopy={() => void card.copy()}
                    onContact={card.contact}
                    onBack={model.toList}
                    reminderVisible={card.reminderVisible}
                    reminderOpen={card.reminderOpen}
                    reminderPending={card.reminderPending}
                    reminderScheduledLabel={card.reminderScheduledLabel}
                    reminderError={card.reminderError}
                    onRetryReminder={card.retryReminder}
                    onOpenReminder={card.openReminder}
                    onCloseReminder={card.closeReminder}
                    onScheduleReminder={card.scheduleCallbackReminder}
                    feedback={
                        !narrow && card.hasFeedback ? (
                            <CandidateCardFeedback model={card} />
                        ) : undefined
                    }
                />
            ) : (
                <CarouselResult
                    state={state === 'ready' ? 'loading' : state}
                    header={header}
                    issue={model.issue}
                    onAction={getResultAction()}
                />
            )}
            {filters && (
                <CandidateFilters
                    state={model.state}
                    cities={model.cities}
                    onClose={() => setFilters(false)}
                    onApply={(value) => {
                        setFilters(false);
                        model.filter(value);
                    }}
                />
            )}
            <CandidateClearDialog model={card} onCleared={model.onCleared} />
        </>
    );
}
