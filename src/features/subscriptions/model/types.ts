import type { Source } from '@/shared/api/contracts';

export interface SubscriptionCardView {
    source: Source;
    label: string;
    tone: 'success' | 'warning';
    date: string;
    access: string;
    features: string[];
    action: string;
    primary: boolean;
    history?: boolean;
    actionKind?: 'contact' | 'candidates';
}
export interface SubscriptionSummaryView {
    label: string;
    detail: string;
    hint: string;
    history?: boolean;
}
export type SubscriptionViewState =
    | 'ready'
    | 'loading'
    | 'error'
    | 'none'
    | 'expired'
    | 'unavailable';
