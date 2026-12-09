import type { ReactNode } from 'react';
import type { ActivityViewState } from '../model';

export interface ActivityRowView {
    id: number;
    time: string;
    actor: string;
    event: string;
    object: string;
    requestId: string;
    target?: string;
}

export interface ActivityDesktopProps {
    state: ActivityViewState;
    errorText?: string;
    periodLabel?: string;
    periodButtonLabel?: string;
    rows: ActivityRowView[];
    rangeLabel: string;
    eventLabel: string;
    today: boolean;
    delivery: ReactNode;
    onEvent: () => void;
    onToday: () => void;
    onPeriod: () => void;
    onReset: () => void;
    onRetry: () => void;
    onPrevious?: () => void;
    onNext?: () => void;
    popover?: ReactNode;
    message?: ReactNode;
}
