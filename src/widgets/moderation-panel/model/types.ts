import type { ModerationReview } from '@/shared/api/contracts';

export type ReviewState =
    | 'ready'
    | 'loading'
    | 'error'
    | 'offline'
    | 'conflict'
    | 'automatic'
    | 'unavailable'
    | 'missing'
    | 'invalid'
    | 'saving'
    | 'saveerror'
    | 'skipping'
    | 'skiperror';

export type RejectState = 'confirm' | 'rejecting' | 'rejecterror';

export interface ModerationViewProps {
    state: ReviewState;
    review?: ModerationReview;
    phone: string;
    onPhone: (value: string) => void;
    arrival?: string;
    actionTime?: string;
    error?: string;
    onBack: () => void;
    onRetry: () => void;
    onNext: () => void;
    moving?: boolean;
    decisionComplete?: boolean;
    onApprove: () => void;
    onReject: () => void;
    onSkip: () => void;
}

export interface RejectDialogProps {
    state: RejectState;
    name: string;
    job: string;
    source: string;
    onConfirm: () => void;
    onClose: () => void;
    error?: string;
}
