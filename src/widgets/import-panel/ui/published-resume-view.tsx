import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { PageHeader } from '@/shared/ui/page-header';
import { formatShortDateTime } from '@/shared/lib';
import { sourceLabel } from '@/features/queue';
import type { ModerationReview } from '@/shared/api/contracts';
import { ImportProfile } from './import-profile';
import styles from './import.module.scss';

interface PublishedResumeViewProps {
  review: ModerationReview;
  onBack: () => void;
  actionTime?: string;
}

export function PublishedResumeView({
  review,
  onBack,
  actionTime,
}: PublishedResumeViewProps) {
  const c = review.candidate,
    when = actionTime ?? formatShortDateTime(c.acceptedAt ?? c.createdAt);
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
      <Button className={styles.back} variant="secondary" onClick={onBack}>
        К импорту
      </Button>
      <div className={`crm-element crm-layout ${styles.columns}`}>
        <ImportProfile candidate={c} readonly />
        <aside className={`crm-element crm-aside ${styles.publishedPanel}`}>
          <h2 className="crm-element crm-section-title">Опубликовано в базе</h2>
          <Badge variant="tag" tone="success" label="Одобрено" />
          <h4 className="crm-element crm-detail-heading">
            Проверенный телефон
          </h4>
          <strong className="crm-element crm-emphasis">
            {c.phone || 'Не указан'}
          </strong>
          <p className="crm-element crm-text">
            {when}
            {review.lastAction ? ` · ${review.lastAction.actor}` : ''}
            <br className="crm-element crm-line-break" />
            {review.lastAction?.event === 'resume.imported'
              ? 'Резюме добавлено вручную'
              : 'Резюме одобрено'}
          </p>
          <p className="crm-element crm-text">
            Решение уже сохранено. Повторная модерация не требуется.
          </p>
        </aside>
      </div>
    </section>
  );
}
