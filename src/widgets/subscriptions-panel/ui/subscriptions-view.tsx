import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { useNarrowViewport } from '@/shared/lib/hooks';
import type { SubscriptionsViewProps } from '../model/types';
import { SubscriptionsContent } from './subscriptions-content';
import styles from './subscriptions.module.scss';

export const SubscriptionsView: FC<SubscriptionsViewProps> = (props) => {
    const narrow = useNarrowViewport();

    return (
        <section
            className={`crm-element crm-section ${styles.page}`}
            data-subscriptions
        >
            <header className="crm-element crm-header">
                <Title
                    as="h1"
                    className={`crm-element crm-title ${styles.headingTitle}`}
                >
                    Мои подписки
                </Title>
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles.headingText}`}
                >
                    Доступ к источникам и сроки действия
                </Text>
            </header>

            <SubscriptionsContent {...props} narrow={narrow} />
        </section>
    );
};
