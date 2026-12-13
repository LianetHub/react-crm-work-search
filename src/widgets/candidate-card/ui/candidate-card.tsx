import { ResumeInfo } from '@/features/candidates';
import type { FC } from 'react';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { getCandidateCardView, type CandidateCardProps } from '../model';
import { CandidateCardHeader } from './candidate-card-header';
import { CandidateCardSkeleton } from './candidate-card-skeleton';
import { CandidateCardDetails } from './candidate-card-details';
import { CandidateCardWork } from './candidate-card-work';
import styles from './candidate-card.module.scss';

export { CandidateCardHeader } from './candidate-card-header';
export { CandidateCardState } from './candidate-card-state';
export type { CandidateCardProps } from '../model';

export const CandidateCard: FC<CandidateCardProps> = (props) => {
    const {
        header,
        footer,
        onBack,
        accessLabel,
        loadingNext = false,
        showSkeleton = false,
    } = props;
    const narrow = useNarrowViewport();
    const view = getCandidateCardView(props, narrow);

    return (
        <section
            className={`crm-element crm-section ${styles.page} ${view.carousel ? styles.carousel : ''}`}
            aria-label="Карточка кандидата"
        >
            {header ?? (
                <CandidateCardHeader
                    name={view.name}
                    source={view.source}
                    onBack={onBack}
                    accessLabel={accessLabel}
                />
            )}

            {!showSkeleton && <ResumeInfo candidate={props.candidate} />}
            {showSkeleton ? (
                <CandidateCardSkeleton showProgress={false} />
            ) : (
                <div
                    className={`crm-element crm-layout ${styles.columns}`}
                    aria-busy={loadingNext || undefined}
                    inert={loadingNext || undefined}
                >
                    <CandidateCardDetails {...props} view={view} />
                    <CandidateCardWork {...props} view={view} />
                </div>
            )}

            {footer}
        </section>
    );
};
