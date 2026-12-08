import type { FC } from 'react';
import { ArrowSquareOut } from '@phosphor-icons/react';
import { CandidateAvatar } from '@/shared/ui/candidate-avatar';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import type { ModerationReview } from '@/shared/api/contracts';
import { originalResumeUrl } from '@/entities/candidate';
import { sourceLabel } from '@/features/queue';
import { formatModerationDate } from '../model/moderation-formatters';
import styles from './moderation.module.scss';

interface CandidateProfileProps {
  review: ModerationReview;
  arrival: string | undefined;
}

export const CandidateProfile: FC<CandidateProfileProps> = ({
  review,
  arrival,
}) => {
  const candidate = review.candidate;
  const name = candidate.fullName ?? 'Имя не указано';
  const original = originalResumeUrl(candidate.originalUrl);
  const source = sourceLabel(candidate.source);
  const arrivedAt = arrival ?? formatModerationDate(candidate.createdAt);

  const duplicateText =
    review.duplicate.kind === 'unknown'
      ? 'Данные о проверке совпадений недоступны.'
      : review.duplicate.kind === 'none'
        ? 'Совпадений в базе не найдено. Резюме ожидает ручного решения.'
        : `Найден точный дубль: ${source}, ID ${candidate.externalId}. Требуется ручная проверка.`;

  return (
    <article className={`crm-element crm-card ${styles.profilePanel}`}>
      <div className={`crm-element crm-layout ${styles.identity}`}>
        <CandidateAvatar
          className={styles.avatar}
          name={candidate.fullName}
          src={candidate.photoUrl}
        />
        <div className="crm-element crm-layout">
          <h2 className="crm-element crm-section-title">{name}</h2>
          <p className="crm-element crm-text">
            {candidate.jobTitle ?? 'Должность не указана'}
          </p>
          <small className="crm-element crm-metadata">
            {source}, {candidate.city ?? 'Город не указан'}
            {candidate.age !== null ? `, ${candidate.age} лет` : ''}
          </small>
        </div>
      </div>
      <hr className="crm-element crm-divider" />
      <h3 className="crm-element crm-subheading">Опыт и исходные данные</h3>
      <p className={`crm-element crm-text ${styles.experience}`}>
        {candidate.experience ?? 'Опыт не указан'}
      </p>
      <div className={`crm-element crm-layout ${styles.fields}`}>
        <TextField
          id="moderation-source"
          label="Источник"
          value={source}
          readOnly
          onChange={() => {}}
        />
        <TextField
          id="moderation-arrived"
          label="Загружено"
          value={arrivedAt}
          readOnly
          onChange={() => {}}
        />
      </div>
      {original ? (
        <a
          className={`crm-element crm-link ${styles.original}`}
          href={original}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ArrowSquareOut className="crm-element crm-icon" size={20} />
          Открыть оригинал
        </a>
      ) : (
        <Button
          variant="secondary"
          icon={<ArrowSquareOut className="crm-element crm-icon" size={20} />}
          disabled
        >
          Оригинал недоступен
        </Button>
      )}
      <div className={`crm-element crm-layout ${styles.duplicate}`}>
        <strong className="crm-element crm-emphasis">Проверка на дубли</strong>
        <p className="crm-element crm-text">{duplicateText}</p>
      </div>
    </article>
  );
};
