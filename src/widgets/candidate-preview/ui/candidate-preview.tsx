import { CandidateAvatar } from '@/shared/ui/candidate-avatar';
import { ArrowSquareOut, Copy, MapPin, Phone } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { CommentField } from '@/shared/ui/comment-field';
import {
  CandidateStatus,
  CandidateContacts,
  CallbackReminder,
} from '@/features/candidates';
import { originalResumeUrl } from '@/entities/candidate';
import type { CandidatePreviewProps } from '../types';
import styles from './candidate-preview.module.scss';

export type { CandidatePreviewProps };

/** Shared compact composition. Full card and its additional states are accepted in stage 08. */
export function CandidatePreview({
  candidate,
  city,
  status,
  note,
  experienceTitle,
  phoneLabel,
  onStatus,
  onNote,
  onSave,
  onCopy,
  onContact,
  onFull,
  saving,
  statusPending,
  noteDisabled,
  saveDisabled,
  feedback,
  reminderVisible = false,
  reminderOpen = false,
  reminderPending = false,
  reminderScheduledLabel,
  onOpenReminder,
  onCloseReminder,
  onScheduleReminder,
}: CandidatePreviewProps) {
  const original = originalResumeUrl(candidate.originalUrl);

  return (
    <aside
      className={`crm-element crm-aside ${styles.preview}`}
      aria-label="Превью кандидата"
      data-candidate-preview
    >
      <div className={`crm-element crm-layout ${styles.profile}`}>
        <CandidateAvatar
          className={styles.portrait}
          name={candidate.fullName}
          src={candidate.photoUrl}
        />
        <div className={`crm-element crm-layout ${styles.identity}`}>
          <h2 className="crm-element crm-section-title">
            {onFull ? (
              <button
                className="crm-element crm-action crm-control"
                type="button"
                onClick={onFull}
              >
                {candidate.fullName ?? 'Имя не указано'}
              </button>
            ) : (
              (candidate.fullName ?? 'Имя не указано')
            )}
          </h2>
          {candidate.jobTitle && (
            <p className="crm-element crm-text">{candidate.jobTitle}</p>
          )}
          {(city || candidate.age !== null) && (
            <small className="crm-element crm-metadata">
              {city && <MapPin className="crm-element crm-icon" size={16} />}
              {[city, candidate.age !== null ? candidate.age + ' лет' : '']
                .filter(Boolean)
                .join(', ')}
            </small>
          )}
          {candidate.phone && (
            <Button
              className={styles.phone}
              variant="secondary"
              title="Скопировать телефон"
              icon={<Phone className="crm-element crm-icon" size={20} />}
              onClick={onCopy}
            >
              <span className={`crm-element crm-content ${styles.phoneLabel}`}>
                {phoneLabel ?? candidate.phone}
                <Copy
                  className={`crm-element crm-icon ${styles.copyIcon}`}
                  size={20}
                  aria-hidden="true"
                />
              </span>
            </Button>
          )}
        </div>
        <span className={`crm-element crm-content ${styles.source}`}>
          {candidate.source === 'work'
            ? 'Work.ua'
            : candidate.source === 'robotaua'
              ? 'Robota.ua'
              : 'Вручную'}
        </span>
      </div>

      <div className={`crm-element crm-layout ${styles.status}`}>
        <CandidateStatus
          id={candidate.id}
          label="Статус"
          status={status}
          pending={statusPending}
          onChange={onStatus}
        />
      </div>

      {reminderVisible &&
        onOpenReminder &&
        onCloseReminder &&
        onScheduleReminder && (
          <div className={`crm-element crm-layout ${styles.reminderSlot}`}>
            <CallbackReminder
              open={reminderOpen}
              pending={reminderPending}
              disabled={saveDisabled || statusPending}
              scheduledLabel={reminderScheduledLabel}
              onOpen={onOpenReminder}
              onClose={onCloseReminder}
              onSchedule={onScheduleReminder}
            />
          </div>
        )}

      {(candidate.experience || original) && (
        <div className={`crm-element crm-layout ${styles.experience}`}>
          {candidate.experience && (
            <span className="crm-element crm-content">Опыт</span>
          )}
          <div className={`crm-element crm-layout ${styles.experienceBody}`}>
            {experienceTitle && (
              <h3 className="crm-element crm-subheading">{experienceTitle}</h3>
            )}
            {candidate.experience && (
              <p className="crm-element crm-text">{candidate.experience}</p>
            )}
            {original ? (
              <a
                className={`crm-element crm-link ${styles.original}`}
                href={original}
                target="_blank"
                rel="noopener noreferrer"
              >
                Оригинал резюме{' '}
                <ArrowSquareOut className="crm-element crm-icon" size={16} />
              </a>
            ) : null}
          </div>
        </div>
      )}

      <div className={`crm-element crm-layout ${styles.note}`}>
        <h3 className="crm-element crm-subheading">Личная заметка</h3>
        <div className={`crm-element crm-layout ${styles.noteBody}`}>
          <CommentField
            appearance="note"
            id={`candidate-note-${candidate.id}`}
            label="Текст заметки"
            value={note}
            onChange={onNote}
            disabled={noteDisabled}
            placeholder="Введите заметку"
          />
          <Button
            className={styles.save}
            variant="primary"
            size="control"
            pending={saving}
            disabled={saveDisabled}
            onClick={onSave}
          >
            Сохранить
          </Button>
        </div>
      </div>
      {feedback && (
        <div
          role="status"
          className={`crm-element crm-layout ${styles.feedback}`}
        >
          {feedback}
        </div>
      )}
      <CandidateContacts onContact={onContact} disabled={!candidate.phone} />
    </aside>
  );
}
