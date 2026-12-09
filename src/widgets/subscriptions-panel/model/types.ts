import type { Source } from '@/shared/api/contracts';

import type {
    SubscriptionCardView,
    SubscriptionSummaryView,
    SubscriptionViewState,
} from '@/features/subscriptions';

export type {
    SubscriptionCardView,
    SubscriptionSummaryView,
    SubscriptionViewState,
} from '@/features/subscriptions';

export interface SubscriptionsViewProps {
    state: SubscriptionViewState;
    cards: SubscriptionCardView[];
    summary: SubscriptionSummaryView;
    warning?: { title: string; text: string };
    warnings?: { title: string; text: string }[];
    onAction: (source: Source) => void;
    onRetry: () => void;
    onContact: () => void;
}
