import { CandidateAvatar } from '@/shared/ui/candidate-avatar';
import { ArrowSquareOut } from '@phosphor-icons/react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { originalResumeUrl } from '@/entities/candidate';
import type { Candidate, ImportCandidate } from '@/shared/api/contracts';
import styles from './import.module.scss';

type Resume = Candidate | ImportCandidate;

interface ImportProfileProps {
  candidate: Resume;
  readonly?: boolean;
}

export function ImportProfile({
  candidate: c,
  readonly = false,
}: ImportProfileProps) {
  const original = originalResumeUrl(c.originalUrl);
  return (
    <article className={`crm-element crm-card ${styles.profile}`}>
      <h2 className="crm-element crm-section-title">
        {readonly
          ? 'Исходные сведения'
          : c.source === 'robotaua'
            ? 'Загружено из Robota.ua'
            : 'Данные загружены'}
      </h2>
      <div className={`crm-element crm-layout ${styles.identity}`}>
        <CandidateAvatar
          className={styles.avatar}
          name={c.fullName}
          src={c.photoUrl}
        />
        <div className="crm-element crm-layout">
          <h3 className="crm-element crm-subheading">
            {c.fullName || 'Имя не указано'}
          </h3>
          <p className="crm-element crm-text">
            {c.jobTitle || 'Должность не указана'},{' '}
            {c.city || 'Город не указан'}
            {c.age !== null ? `, ${c.age} лет` : ''}
          </p>
        </div>
      </div>
      <p className="crm-element crm-text">{c.experience || 'Опыт не указан'}</p>
      {c.education && (
        <p className="crm-element crm-text">Образование: {c.education}</p>
      )}
      {c.workLocations && (
        <p className="crm-element crm-text">Место работы: {c.workLocations}</p>
      )}
      {!readonly && (
        <Badge variant="tag" tone="success" label="Дублей не найдено" />
      )}
      {original ? (
        <a
          href={original}
          className={`crm-element crm-link ${styles.original}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ArrowSquareOut className="crm-element crm-icon" size={20} />
          Открыть оригинал
        </a>
      ) : (
        <Button variant="secondary" disabled>
          Оригинал недоступен
        </Button>
      )}
    </article>
  );
}
