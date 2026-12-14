import { useCandidateCities, candidateCityLabel } from '@/features/candidates';
import { resumeStamp, formatAge } from '@/shared/lib';
import { Text, Title } from '@/shared/ui/typography';
import type { FC } from 'react';
import { ArrowSquareOutIcon } from '@phosphor-icons/react';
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
    const { cities } = useCandidateCities();
    const source = sourceLabel(candidate.source);
    const arrivedAt = arrival ?? formatModerationDate(candidate.createdAt);

    function getDuplicateText() {
        switch (review.duplicate.kind) {
            case 'unknown':
                return 'Данные о проверке совпадений недоступны.';
            case 'none':
                return 'Совпадений в базе не найдено. Резюме ожидает ручного решения.';
            default:
                return `Найден точный дубль: ${source}, ID ${candidate.externalId}. Требуется ручная проверка.`;
        }
    }

    const duplicateText = getDuplicateText();

    return (
        <article className={`crm-element crm-card ${styles.profilePanel}`}>
            <div className={`crm-element crm-layout ${styles.identity}`}>
                <CandidateAvatar
                    className={styles.avatar}
                    name={candidate.fullName}
                    src={candidate.photoUrl}
                />
                <div className="crm-element crm-layout">
                    <Title as="h2" className="crm-element crm-section-title">
                        {name}
                    </Title>
                    <Text as="p" className="crm-element crm-text">
                        {candidate.jobTitle ?? 'Должность не указана'}
                    </Text>
                    <Text as="small" className="crm-element crm-metadata">
                        {source},{' '}
                        {candidateCityLabel(
                            candidate.city,
                            cities.find((c) => c.id === candidate.searchCityId)
                                ?.label,
                        ) || 'Город не указан'}
                        {candidate.age !== null
                            ? `, ${formatAge(candidate.age)}`
                            : ''}
                    </Text>
                </div>
            </div>
            <Text as="small">{resumeStamp(candidate)}</Text>
            <hr className="crm-element crm-divider" />
            <Title as="h3" className="crm-element crm-subheading">
                Опыт и исходные данные
            </Title>
            <Text
                as="p"
                className={`crm-element crm-text ${styles.experience}`}
            >
                {candidate.experience ?? 'Опыт не указан'}
            </Text>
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
                    <ArrowSquareOutIcon
                        className="crm-element crm-icon"
                        size={20}
                    />
                    Открыть оригинал
                </a>
            ) : (
                <Button
                    variant="secondary"
                    icon={
                        <ArrowSquareOutIcon
                            className="crm-element crm-icon"
                            size={20}
                        />
                    }
                    disabled
                >
                    Оригинал недоступен
                </Button>
            )}
            <div className={`crm-element crm-layout ${styles.duplicate}`}>
                <Text as="strong" className="crm-element crm-emphasis">
                    Проверка на дубли
                </Text>
                <Text as="p" className="crm-element crm-text">
                    {duplicateText}
                </Text>
            </div>
        </article>
    );
};
