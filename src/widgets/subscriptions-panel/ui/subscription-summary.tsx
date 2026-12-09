import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { Badge } from '@/shared/ui/badge';
import type { SubscriptionSummaryView } from '../model/types';
import styles from './subscriptions.module.scss';

interface SubscriptionSummaryProps {
    summary: SubscriptionSummaryView;
    narrow: boolean;
}

export const SubscriptionSummary: FC<SubscriptionSummaryProps> = ({
    summary,
    narrow,
}) => (
    <section className={`crm-element crm-section ${styles.summary}`}>
        <Title
            as="h2"
            className={`crm-element crm-section-title ${styles.summaryTitle}`}
        >
            Общая база резюме
        </Title>
        <div className={`crm-element crm-layout ${styles.summaryAccess}`}>
            {narrow ? (
                <Text
                    as="strong"
                    className={`crm-element crm-emphasis ${styles.summaryLabel}`}
                >
                    {summary.label}
                </Text>
            ) : (
                <div className={`crm-element crm-layout ${styles.badgeWrap}`}>
                    <Badge
                        className={styles.subscriptionBadge}
                        variant="tag"
                        tone="success"
                        label={summary.label}
                    />
                </div>
            )}
            <Text
                as="p"
                className={`crm-element crm-text ${styles.summaryDetail}`}
            >
                {summary.detail}
            </Text>
        </div>
        <Text as="p" className={`crm-element crm-text ${styles.summaryHint}`}>
            {summary.hint}
        </Text>
    </section>
);
