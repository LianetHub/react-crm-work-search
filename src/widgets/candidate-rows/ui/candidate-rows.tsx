import { memo, useMemo } from 'react';
import { MapPin } from '@phosphor-icons/react';
import { CandidateAvatar } from '@/shared/ui/candidate-avatar';
import { Button } from '@/shared/ui/button';
import { TableRow } from '@/shared/ui/data-table';
import type { Candidate, CityOption } from '@/shared/api/contracts';
import styles from './candidates.module.scss';

const WIDTHS = [112, 180, 164, 108, 94];
type OpenCandidate = (id: number, full?: boolean) => void;
interface RowProps {
  candidate: Candidate;
  city: string;
  selected: boolean;
  narrow: boolean;
  summary?: string;
  onOpen: OpenCandidate;
}
const CandidateRow = memo(function CandidateRow({
  candidate,
  city,
  selected,
  narrow,
  summary,
  onOpen,
}: RowProps) {
  const source =
    candidate.source === 'work'
      ? 'Work.ua'
      : candidate.source === 'robotaua'
        ? 'Robota.ua'
        : 'Добавлен вручную';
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
        <p className="crm-element crm-text">
          {candidate.jobTitle ?? 'Должность не указана'}
        </p>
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
      <TableRow
        className={styles.row}
        widths={WIDTHS}
        selected={selected}
        onClick={() => onOpen(candidate.id)}
        cells={[
          <CandidateAvatar
            key="avatar"
            className={styles.avatar}
            name={candidate.fullName}
            src={candidate.photoUrl}
          />,
          <span
            key="identity"
            className={`crm-element crm-content ${styles.identity}`}
          >
            <strong className="crm-element crm-emphasis">
              {candidate.fullName ?? 'Имя не указано'}
            </strong>
            {summary && (
              <small className="crm-element crm-metadata">{summary}</small>
            )}
          </span>,
          <span
            key="position"
            className={`crm-element crm-content ${styles.position}`}
          >
            {candidate.jobTitle
              ?.replace('Менеджер по продажам', 'Менеджер\nпо продажам')
              .replace('Оператор call-центра', 'Оператор\ncall-центра') ??
              'Должность не указана'}
          </span>,
          <span
            key="city"
            className={`crm-element crm-content ${styles.rowCity}`}
          >
            <MapPin className="crm-element crm-icon" size={16} />
            {city}
          </span>,
          <span
            key="source"
            className={`crm-element crm-content ${styles.source}`}
          >
            {source}
          </span>,
        ]}
      />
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
