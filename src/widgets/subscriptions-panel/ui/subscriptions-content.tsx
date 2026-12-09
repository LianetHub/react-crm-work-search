import type { FC } from 'react';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { ResultState } from '@/shared/ui/result-state';
import { subscriptionMessage } from '../model/subscription-messages';
import type { SubscriptionsViewProps } from '../model/types';
import { SubscriptionLoading } from './subscription-loading';
import { SubscriptionCard } from './subscription-card';
import { SubscriptionSummary } from './subscription-summary';
import { SubscriptionWarning } from './subscription-warning';
import styles from './subscriptions.module.scss';

interface SubscriptionsContentProps extends SubscriptionsViewProps {
    narrow: boolean;
}

export const SubscriptionsContent: FC<SubscriptionsContentProps> = ({
    state,
    cards,
    summary,
    warning,
    warnings,
    onAction,
    onRetry,
    onContact,
    narrow,
}) => {
    if (state === 'loading') {
        return <SubscriptionLoading />;
    }

    if (state !== 'ready') {
        const message = subscriptionMessage(state, narrow);

        return (
            <div
                className={`crm-element crm-layout ${styles.result} ${message.retry ? styles.error : ''}`}
            >
                <ResultState
                    title={message.title}
                    text={message.text}
                    actionLabel={message.actionLabel}
                    actionIcon={
                        !narrow && message.retry ? (
                            <ArrowClockwiseIcon
                                className="crm-element crm-icon"
                                data-refresh-icon
                                size={20}
                            />
                        ) : undefined
                    }
                    onAction={message.retry ? onRetry : onContact}
                />
            </div>
        );
    }

    return (
        <>
            {(warnings ?? (warning ? [warning] : [])).map((item, index) => (
                <SubscriptionWarning key={index} item={item} />
            ))}

            <div className={`crm-element crm-layout ${styles.cards}`}>
                {cards.map((card) => (
                    <SubscriptionCard
                        key={card.source}
                        card={card}
                        onAction={onAction}
                    />
                ))}
            </div>

            <SubscriptionSummary summary={summary} narrow={narrow} />
        </>
    );
};
