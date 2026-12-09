import { Text, Title } from '@/shared/ui/typography';
import { CandidateAvatar } from '@/shared/ui/candidate-avatar';
import type { ReactNode } from 'react';
import { useNarrowViewport } from '@/shared/lib/hooks';
import {
    ArrowSquareOutIcon,
    CopyIcon,
    FloppyDiskIcon,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { CommentField } from '@/shared/ui/comment-field';
import {
    CandidateStatus,
    CandidateContacts,
    CallbackReminder,
} from '@/features/candidates';
import type { CandidatePreviewProps } from '@/widgets/candidate-preview/types';
import { originalResumeUrl } from '@/entities/candidate';
import styles from './candidate-card.module.scss';
import { CandidateCardSkeleton } from './candidate-card-skeleton';
import { getCandidateSource } from '../model';
import { CandidateCardHeader } from './candidate-card-header';

export { CandidateCardHeader } from './candidate-card-header';
export { CandidateCardState } from './candidate-card-state';

export interface CandidateCardProps extends CandidatePreviewProps {
    loadingNext?: boolean;
    showSkeleton?: boolean;
    variant?: 'card' | 'carousel';
    header?: ReactNode;
    footer?: ReactNode;
    context?: string;
    onBack: () => void;
    contactFeedback?: ReactNode;
    accessLabel?: string;
    email?: string | null;
    skills?: string | null;
}
export function CandidateCard({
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
    onBack,
    saving,
    statusPending,
    noteDisabled,
    saveDisabled,
    feedback,
    contactFeedback,
    accessLabel,
    email,
    skills,
    variant = 'card',
    header,
    footer,
    context,
    loadingNext = false,
    showSkeleton = false,
    reminderVisible = false,
    reminderOpen = false,
    reminderPending = false,
    reminderScheduledLabel,
    onOpenReminder,
    onCloseReminder,
    onScheduleReminder,
}: CandidateCardProps) {
    const narrow = useNarrowViewport();
    const carousel = variant === 'carousel';
    const source = getCandidateSource(candidate.source);
    const original = originalResumeUrl(candidate.originalUrl);

    return (
        <section
            className={`crm-element crm-section ${styles.page} ${carousel ? styles.carousel : ''}`}
            aria-label="Карточка кандидата"
        >
            {header ?? (
                <CandidateCardHeader
                    name={candidate.fullName ?? 'Имя не указано'}
                    source={source}
                    onBack={onBack}
                    accessLabel={accessLabel}
                />
            )}
            {showSkeleton ? (
                <CandidateCardSkeleton showProgress={false} />
            ) : (
                <div
                    className={`crm-element crm-layout ${styles.columns}`}
                    aria-busy={loadingNext || undefined}
                    inert={loadingNext || undefined}
                >
                    <article
                        className={`crm-element crm-card ${styles.details}`}
                    >
                        <div
                            className={`crm-element crm-layout ${styles.profile}`}
                        >
                            <CandidateAvatar
                                className={styles.avatar}
                                name={candidate.fullName}
                                src={candidate.photoUrl}
                            />
                            <div className="crm-element crm-layout">
                                <Title
                                    as="h2"
                                    className="crm-element crm-section-title"
                                >
                                    {candidate.fullName ?? 'Имя не указано'}
                                </Title>
                                {candidate.jobTitle && (
                                    <Text
                                        as="p"
                                        className="crm-element crm-text"
                                    >
                                        {candidate.jobTitle}
                                    </Text>
                                )}
                                <Text
                                    as="small"
                                    className="crm-element crm-metadata"
                                >
                                    {[
                                        city,
                                        candidate.age !== null
                                            ? candidate.age + ' лет'
                                            : '',
                                        source,
                                    ]
                                        .filter(Boolean)
                                        .join(', ')}
                                </Text>
                            </div>
                        </div>
                        <hr className="crm-element crm-divider" />
                        {(candidate.phone ||
                            email ||
                            (carousel && !narrow)) && (
                            <div
                                className={`crm-element crm-layout ${styles.fields}`}
                            >
                                {candidate.phone && (
                                    <div className="crm-element crm-layout">
                                        <span className="crm-element crm-content">
                                            {carousel && !narrow
                                                ? 'Контактный телефон'
                                                : 'Телефон'}
                                        </span>
                                        <button
                                            className={`crm-element crm-action crm-control ${styles.copyPhone}`}
                                            type="button"
                                            title="Скопировать телефон"
                                            onClick={onCopy}
                                        >
                                            {phoneLabel ?? candidate.phone}
                                            <CopyIcon
                                                className="crm-element crm-icon"
                                                size={20}
                                                aria-hidden="true"
                                            />
                                        </button>
                                    </div>
                                )}
                                {((carousel && !narrow) || email) && (
                                    <div className="crm-element crm-layout">
                                        <span className="crm-element crm-content">
                                            {carousel && !narrow
                                                ? 'Источник'
                                                : 'Электронная почта'}
                                        </span>
                                        <Text
                                            as="p"
                                            className="crm-element crm-text"
                                        >
                                            {carousel && !narrow
                                                ? source
                                                : email}
                                        </Text>
                                    </div>
                                )}
                            </div>
                        )}
                        {candidate.experience && (
                            <>
                                <Title
                                    as="h3"
                                    className="crm-element crm-subheading"
                                >
                                    {carousel && !narrow
                                        ? (experienceTitle ?? 'Опыт работы')
                                        : 'Опыт работы'}
                                </Title>
                                <div
                                    className={`crm-element crm-layout ${styles.experience}`}
                                >
                                    {experienceTitle &&
                                        (!carousel || narrow) && (
                                            <Title
                                                as="h4"
                                                className="crm-element crm-detail-heading"
                                            >
                                                {experienceTitle}
                                            </Title>
                                        )}
                                    <Text
                                        as="p"
                                        className="crm-element crm-text"
                                    >
                                        {candidate.experience}
                                    </Text>
                                </div>
                            </>
                        )}
                        {(candidate.education || skills) && (
                            <div
                                className={`crm-element crm-layout ${styles.additional}`}
                            >
                                {candidate.education && (
                                    <div className="crm-element crm-layout">
                                        <Title
                                            as="h4"
                                            className="crm-element crm-detail-heading"
                                        >
                                            Образование
                                        </Title>
                                        <Text
                                            as="p"
                                            className="crm-element crm-text"
                                        >
                                            {candidate.education}
                                        </Text>
                                    </div>
                                )}
                                {skills && (
                                    <div className="crm-element crm-layout">
                                        <Title
                                            as="h4"
                                            className="crm-element crm-detail-heading"
                                        >
                                            Языки и навыки
                                        </Title>
                                        <Text
                                            as="p"
                                            className="crm-element crm-text"
                                        >
                                            {skills}
                                        </Text>
                                    </div>
                                )}
                            </div>
                        )}
                        {original ? (
                            <a
                                className={`crm-element crm-link ${styles.original}`}
                                href={original}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                {carousel && !narrow ? (
                                    <>
                                        <ArrowSquareOutIcon
                                            className="crm-element crm-icon"
                                            size={20}
                                        />
                                        Открыть оригинал
                                    </>
                                ) : (
                                    `Оригинал резюме на ${source}`
                                )}
                            </a>
                        ) : null}
                        <CandidateContacts
                            className={styles.contacts}
                            onContact={onContact}
                            phone={candidate.phone}
                        />
                        {contactFeedback && (
                            <div
                                className={`crm-element crm-layout ${styles.contactFeedback}`}
                            >
                                {contactFeedback}
                            </div>
                        )}
                    </article>
                    <aside
                        className={`crm-element crm-aside ${styles.work}`}
                        aria-label="Работа с кандидатом"
                    >
                        <Title as="h3" className="crm-element crm-subheading">
                            {carousel
                                ? 'Результат общения'
                                : 'Работа с кандидатом'}
                        </Title>
                        <div
                            className={`crm-element crm-layout ${styles.status}`}
                        >
                            <CandidateStatus
                                id={candidate.id}
                                label={
                                    carousel
                                        ? 'Изменить статус'
                                        : 'Текущий статус'
                                }
                                status={status}
                                pending={statusPending}
                                onChange={onStatus}
                            />
                        </div>
                        {reminderVisible &&
                            onOpenReminder &&
                            onCloseReminder &&
                            onScheduleReminder && (
                                <CallbackReminder
                                    open={reminderOpen}
                                    pending={reminderPending}
                                    disabled={saveDisabled || statusPending}
                                    scheduledLabel={reminderScheduledLabel}
                                    onOpen={onOpenReminder}
                                    onClose={onCloseReminder}
                                    onSchedule={onScheduleReminder}
                                />
                            )}
                        <Title
                            as="h4"
                            className={`crm-element crm-detail-heading ${styles.noteTitle}`}
                        >
                            Личная заметка
                        </Title>
                        <div
                            className={`crm-element crm-layout ${styles.note}`}
                        >
                            <CommentField
                                appearance="note"
                                id={`candidate-note-${candidate.id}`}
                                label={
                                    carousel && !narrow
                                        ? 'Личная заметка'
                                        : 'Текст заметки'
                                }
                                value={note}
                                onChange={onNote}
                                disabled={noteDisabled}
                                placeholder="Напишите результат общения…"
                            />
                            <Text
                                as="small"
                                className="crm-element crm-metadata"
                            >
                                Заметка видна только вам. Редактируйте её в этом
                                поле.
                            </Text>
                        </div>
                        <Button
                            className={styles.save}
                            variant="primary"
                            icon={
                                <FloppyDiskIcon
                                    className="crm-element crm-icon"
                                    size={20}
                                />
                            }
                            pending={saving}
                            pendingLabel={
                                narrow ? 'Сохраняем изменения…' : undefined
                            }
                            disabled={saveDisabled}
                            onClick={onSave}
                        >
                            {carousel
                                ? 'Сохранить и продолжить'
                                : 'Сохранить изменения'}
                        </Button>
                        {carousel && (
                            <>
                                <Text
                                    as="p"
                                    className={`crm-element crm-text ${styles.saveHint}`}
                                >
                                    Сохраните выбранный статус и заметку, чтобы
                                    перейти к следующему кандидату.
                                </Text>
                                {!narrow && (
                                    <div
                                        className={`crm-element crm-layout ${styles.selection}`}
                                    >
                                        <Text
                                            as="strong"
                                            className="crm-element crm-emphasis"
                                        >
                                            Текущая выборка
                                        </Text>
                                        <Text
                                            as="p"
                                            className="crm-element crm-text"
                                        >
                                            {context}
                                        </Text>
                                    </div>
                                )}
                            </>
                        )}
                        {feedback && (
                            <div
                                className={`crm-element crm-layout ${styles.feedback}`}
                            >
                                {feedback}
                            </div>
                        )}
                    </aside>
                </div>
            )}
            {footer}
        </section>
    );
}
