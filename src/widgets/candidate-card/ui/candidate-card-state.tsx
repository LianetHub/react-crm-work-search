import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { ResultState } from '@/shared/ui/result-state';
import { CandidateCardSkeleton } from './candidate-card-skeleton';
import { CandidateCardHeader } from './candidate-card-header';
import type { CandidateCardStateProps } from '../model';
import styles from './candidate-card.module.scss';

export function CandidateCardState({
  loading,
  title,
  name,
  source,
  onBack,
  onRetry,
  accessLabel,
}: CandidateCardStateProps) {
  const narrow = useNarrowViewport();
  return (
    <section
      className={`crm-element crm-section ${styles.page} ${styles.state}`}
    >
      <CandidateCardHeader
        name={name}
        source={source}
        onBack={onBack}
        accessLabel={accessLabel}
      />
      {loading ? (
        <CandidateCardSkeleton />
      ) : narrow ? (
        <div className={`crm-element crm-layout ${styles.mobileResult}`}>
          <ResultState
            title={title}
            text="Попробуйте ещё раз. Контекст списка сохранён."
            actionLabel="Повторить загрузку"
            onAction={onRetry}
          />
        </div>
      ) : (
        <ResultState
          title={title}
          text="Попробуйте ещё раз. Вы останетесь в текущем разделе."
          actionLabel="Повторить загрузку"
          actionIcon={
            <ArrowClockwiseIcon
              className="crm-element crm-icon"
              data-refresh-icon
              size={20}
            />
          }
          onAction={onRetry}
        />
      )}
    </section>
  );
}
