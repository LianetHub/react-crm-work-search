import { memo, useMemo } from 'react';
import { MapPin } from '@phosphor-icons/react';
import { CandidateAvatar } from '@/shared/ui/candidate-avatar';
import { Button } from '@/shared/ui/button';
import type { Candidate, CityOption } from '@/shared/api/contracts';
import styles from './candidates.module.scss';

type OpenCandidate = (id: number, full?: boolean) => void;

interface RowProps {
  candidate: Candidate;
  city: string;
  selected: boolean;
  narrow: boolean;
  summary?: string;
  onOpen: OpenCandidate;
}

function sourceLabel(source: Candidate['source']): string {
  if (source === 'work') {
    return 'Work.ua';
  }

  if (source === 'robotaua') {
    return 'Robota.ua';
  }

  return 'Добавлен вручную';
}

const CandidateRow = memo(function CandidateRow({
  candidate,
  city,
  selected,
  narrow,
  summary,
  onOpen,
}: RowProps) {
  const source = sourceLabel(candidate.source);
  const jobTitle = candidate.jobTitle ?? 'Должность не указана';

  if (narrow) {
    return (
      <article
        data-candidate-row
        className={`crm-element crm-card ${styles.mobileCard}`}
      >
        <div className={`crm-element crm-layout ${styles.mobileIdentity}`}>
          <CandidateAvatar
            className={styles.avatar}
            name={candidate.fullName}
            src={candidate.photoUrl}
          />
          <h2 className="crm-element crm-section-title">
            {candidate.fullName ?? 'Имя не указано'}
          </h2>
        </div>
        <p className="crm-element crm-text">{jobTitle}</p>
        <small className="crm-element crm-metadata">
          {city}, {source}
        </small>
        <Button variant="secondary" onClick={() => onOpen(candidate.id, true)}>
          Открыть карточку
        </Button>
      </article>
    );
  }

  return (
    <div
      data-candidate-row
      className={`crm-element crm-layout ${styles.rowWrap}`}
    >
      <button
        type="button"
        className={`crm-element crm-action crm-control ${styles.row} ${selected ? styles.rowSelected : ''}`}
        aria-pressed={selected}
        onClick={() => onOpen(candidate.id)}
      >
        <CandidateAvatar
          className={styles.avatar}
          name={candidate.fullName}
          src={candidate.photoUrl}
        />
        <span className={`crm-element crm-content ${styles.identity}`}>
          <strong className="crm-element crm-emphasis">
            {candidate.fullName ?? 'Имя не указано'}
          </strong>
          <span className={`crm-element crm-content ${styles.jobTitle}`}>
            {jobTitle}
          </span>
          {summary && (
            <small className="crm-element crm-metadata">{summary}</small>
          )}
        </span>
        <span className={`crm-element crm-content ${styles.position}`}>
          {jobTitle}
        </span>
        <span className={`crm-element crm-content ${styles.rowCity}`}>
          <MapPin className="crm-element crm-icon" size={16} />
          {city}
        </span>
        <span className={`crm-element crm-content ${styles.source}`}>
          {source}
        </span>
      </button>
    </div>
  );
});

/** Query's structural sharing keeps unchanged candidate objects stable across refetches. */
export const CandidateRows = memo(function CandidateRows({
  items,
  cities,
  selected,
  narrow,
  onOpen,
  summaries,
}: {
  items: Candidate[];
  cities: CityOption[];
  selected?: number;
  narrow: boolean;
  onOpen: OpenCandidate;
  summaries?: Record<number, string>;
}) {
  const cityLabels = useMemo(
    () => new Map(cities.map((city) => [city.residenceCity, city.label])),
    [cities],
  );

  return items.map((candidate) => (
    <CandidateRow
      key={candidate.id}
      candidate={candidate}
      city={cityLabels.get(candidate.city ?? '') ?? candidate.city ?? ''}
      selected={selected === candidate.id}
      narrow={narrow}
      onOpen={onOpen}
      summary={summaries?.[candidate.id]}
    />
  ));
});
