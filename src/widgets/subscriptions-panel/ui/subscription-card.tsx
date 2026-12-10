import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { CalendarBlankIcon } from '@phosphor-icons/react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import type {
    SubscriptionCardView,
    SubscriptionsViewProps,
} from '../model/types';
import styles from './subscriptions.module.scss';

interface SubscriptionCardProps {
    card: SubscriptionCardView;
    onAction: SubscriptionsViewProps['onAction'];
}

export const SubscriptionCard: FC<SubscriptionCardProps> = ({
    card,
    onAction,
}) => (
    <article
        className={`crm-element crm-card ${styles.card}`}
        aria-label={card.source === 'work' ? 'Work.ua' : 'Robota.ua'}
    >
        <div className={`crm-element crm-layout ${styles.cardHeader}`}>
            <Title
                as="h2"
                className={`crm-element crm-section-title ${styles.cardTitle}`}
            >
                {card.source === 'work' ? 'Work.ua' : 'Robota.ua'}
            </Title>
            <div className={`crm-element crm-layout ${styles.badgeWrap}`}>
                <Badge
                    className={`${styles.subscriptionBadge} ${card.tone === 'warning' ? styles.subscriptionBadgeWarning : ''}`}
                    variant="tag"
                    tone={card.tone}
                    label={card.label}
                />
            </div>
        </div>
        {card.date && (
            <>
                <Text as="p" className={`crm-element crm-text ${styles.date}`}>
                    <CalendarBlankIcon
                        className={`crm-element crm-icon ${styles.dateIcon}`}
                        size={20}
                        aria-hidden="true"
                    />
                    <span className={styles.dateText}>
                        <span className={styles.dateCaption}>
                            Дата окончания подписки:
                        </span>{' '}
                        <span className={styles.dateValue}>{card.date}</span>
                    </span>
                </Text>
                <hr className={`crm-element crm-divider ${styles.divider}`} />
            </>
        )}
        <Title
            as="h3"
            className={`crm-element crm-subheading ${styles.accessTitle}`}
        >
            {card.access}
        </Title>
        <Text as="p" className={`crm-element crm-text ${styles.features}`}>
            {card.features.map((line, i) => (
                <span
                    className={`crm-element crm-content ${styles.featureLine}`}
                    key={i}
                >
                    {line}
                </span>
            ))}
        </Text>
        <Button
            className={card.primary ? styles.primary : styles.secondary}
            variant={card.primary ? 'primary' : 'secondary'}
            onClick={() => onAction(card.source)}
        >
            {card.action}
        </Button>
    </article>
);
