import type { FC } from 'react';
import { LoadingProgress } from '@/shared/ui/skeleton';
import styles from './candidate-card.module.scss';
import loading from './candidate-card-skeleton.module.scss';

interface CandidateCardSkeletonProps {
    showProgress?: boolean;
}

export const CandidateCardSkeleton: FC<CandidateCardSkeletonProps> = ({
    showProgress = true,
}) => (
    <div
        className={`crm-element crm-layout ${styles.columns} ${loading.skeleton}`}
        aria-busy="true"
        aria-label="Загрузка"
    >
        {showProgress && <LoadingProgress />}
        <div className={`crm-element ${styles.details}`} aria-hidden="true">
            <div className={`crm-element ${styles.profile}`}>
                <span
                    className={`crm-element ${styles.avatar} ${loading.portrait}`}
                />
                <div className={`crm-element ${loading.identity}`}>
                    <span className={`crm-element ${loading.title}`} />
                    <span className={`crm-element ${loading.bar}`} />
                    <span className={`crm-element ${loading.short}`} />
                </div>
            </div>
            <span className={`crm-element ${loading.divider}`} />
            <span className={`crm-element ${loading.title}`} />
            <span className={`crm-element ${loading.paragraph}`} />
            <span className={`crm-element ${loading.short}`} />
            <span className={`crm-element ${loading.bar}`} />
            <div className={`crm-element ${loading.pair}`}>
                <span className={`crm-element ${loading.control}`} />
                <span className={`crm-element ${loading.control}`} />
            </div>
            <div className={`crm-element ${loading.pair}`}>
                {[0, 1, 2].map((item) => (
                    <span
                        key={item}
                        className={`crm-element ${loading.control}`}
                    />
                ))}
            </div>
        </div>
        <div className={`crm-element ${styles.work}`} aria-hidden="true">
            <span className={`crm-element ${loading.title}`} />
            <span className={`crm-element ${loading.short}`} />
            <span className={`crm-element ${loading.control}`} />
            <span className={`crm-element ${loading.short}`} />
            <span className={`crm-element ${loading.note}`} />
            <span className={`crm-element ${loading.control}`} />
            <span className={`crm-element ${loading.paragraph}`} />
        </div>
    </div>
);
