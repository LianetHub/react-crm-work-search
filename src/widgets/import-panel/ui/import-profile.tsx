import { CandidateFacts } from '@/features/candidates';
import { Text, Title } from '@/shared/ui/typography';
import { CandidateAvatar } from '@/shared/ui/candidate-avatar';
import { ArrowSquareOutIcon } from '@phosphor-icons/react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { originalResumeUrl } from '@/entities/candidate';
import type { Candidate } from '@/shared/api/contracts';
import styles from './import.module.scss';

type Resume = Candidate;

interface ImportProfileProps {
    candidate: Resume;
    readonly?: boolean;
}

export function ImportProfile({
    candidate: c,
    readonly = false,
}: ImportProfileProps) {
    const original = originalResumeUrl(c.originalUrl);

    function getProfileTitle(): string {
        if (readonly) {
            return 'Исходные сведения';
        }
        if (c.source === 'robotaua') {
            return 'Загружено из Robota.ua';
        }

        return 'Данные загружены';
    }

    return (
        <article className={`crm-element crm-card ${styles.profile}`}>
            <Title as="h2" className="crm-element crm-section-title">
                {getProfileTitle()}
            </Title>
            <div className={`crm-element crm-layout ${styles.identity}`}>
                <CandidateAvatar
                    className={styles.avatar}
                    name={c.fullName}
                    src={c.photoUrl}
                />
                <div className="crm-element crm-layout">
                    <Title as="h3" className="crm-element crm-subheading">
                        {c.fullName || 'Имя не указано'}
                    </Title>
                    <Text as="p" className="crm-element crm-text">
                        {c.jobTitle || 'Должность не указана'}
                    </Text>
                    <CandidateFacts
                        candidate={c}
                        city={c.city || 'Город не указан'}
                    />
                </div>
            </div>
            <Text as="p" className="crm-element crm-text">
                {c.experience || 'Опыт не указан'}
            </Text>
            {c.education && (
                <Text as="p" className="crm-element crm-text">
                    Образование: {c.education}
                </Text>
            )}
            {c.workLocations && (
                <Text as="p" className="crm-element crm-text">
                    Место работы: {c.workLocations}
                </Text>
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
                    <ArrowSquareOutIcon
                        className="crm-element crm-icon"
                        size={20}
                    />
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
