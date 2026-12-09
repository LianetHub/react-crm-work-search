import type { FC } from 'react';
import { Text } from '@/shared/ui/typography';
import type { SubscriptionsViewProps } from '../model/types';
import styles from './subscriptions.module.scss';

interface SubscriptionWarningProps {
    item: NonNullable<SubscriptionsViewProps['warning']>;
}

export const SubscriptionWarning: FC<SubscriptionWarningProps> = ({ item }) => (
    <aside className={`crm-element crm-aside ${styles.warning}`}>
        <Text
            as="strong"
            className={`crm-element crm-emphasis ${styles.warningTitle}`}
        >
            {item.title}
        </Text>
        <Text as="p" className={`crm-element crm-text ${styles.warningText}`}>
            {item.text}
        </Text>
    </aside>
);
