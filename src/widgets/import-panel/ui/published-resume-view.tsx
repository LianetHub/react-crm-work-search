import { Text, Title } from '@/shared/ui/typography';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { PageHeader } from '@/shared/ui/page-header';
import { ResumeInfo } from '@/features/candidates';
import { formatShortDateTime } from '@/shared/lib';
import { sourceLabel } from '@/features/queue';
import type { ModerationReview } from '@/shared/api/contracts';
import { ImportProfile } from './import-profile';
import styles from './import.module.scss';

interface PublishedResumeViewProps {
    review: ModerationReview;
    onBack: () => void;
    onEdit: () => void;
    fromQueue: boolean;
    actionTime?: string;
}

export function PublishedResumeView({
    review,
    onBack,
    onEdit,
    fromQueue,
    actionTime,
}: PublishedResumeViewProps) {
    const c = review.candidate;
    const when = actionTime ?? formatShortDateTime(c.acceptedAt ?? c.createdAt);

    return (
        <section
            className={`crm-element crm-section ${styles.page} ${styles.published}`}
            data-import
            data-state="readonly"
        >
            <PageHeader
                title="Просмотр резюме"
                subtitle={`${sourceLabel(c.source)} / ${c.fullName || 'Имя не указано'}`}
                className={styles.heading}
            />
            <Button
                className={styles.back}
                variant="secondary"
                onClick={onBack}
            >
                {fromQueue ? 'К очереди' : 'К импорту'}
            </Button>
            <div className={`crm-element crm-layout ${styles.columns}`}>
                <ImportProfile candidate={c} readonly />
                <aside
                    className={`crm-element crm-aside ${styles.publishedPanel}`}
                >
                    <ResumeInfo candidate={c} />
                    <Button variant="secondary" onClick={onEdit}>
                        Редактировать резюме
                    </Button>
                    {c.isTrash ? (
                        <Text>В корзине</Text>
                    ) : (
                        <>
                            <Title
                                as="h2"
                                className="crm-element crm-section-title"
                            >
                                Опубликовано в базе
                            </Title>
                            <Badge
                                variant="tag"
                                tone="success"
                                label="Одобрено"
                            />
                            <Title
                                as="h4"
                                className="crm-element crm-detail-heading"
                            >
                                Проверенный телефон
                            </Title>
                            <Text
                                as="strong"
                                className="crm-element crm-emphasis"
                            >
                                {c.phone || 'Не указан'}
                            </Text>
                            <Text as="p" className="crm-element crm-text">
                                {when}
                                {review.lastAction
                                    ? `, ${review.lastAction.actor}`
                                    : ''}
                                <br className="crm-element crm-line-break" />
                                {review.lastAction?.event === 'resume.imported'
                                    ? 'Резюме добавлено вручную'
                                    : 'Резюме одобрено'}
                            </Text>
                            <Text as="p" className="crm-element crm-text">
                                Решение уже сохранено. Повторная модерация не
                                требуется.
                            </Text>
                        </>
                    )}
                </aside>
            </div>
        </section>
    );
}
