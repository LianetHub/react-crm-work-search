import type { Candidate, ModerationReview } from '@/shared/api/contracts';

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
    gender: Candidate['gender'];
    photo?: File;
    onGender: (gender: Candidate['gender']) => void;
    onPhoto: (file?: File) => void;
    onEdit: () => void;
    onPhone: (value: string) => void;
    arrival?: string;
    actionTime?: string;
    error?: string;
    onBack: () => void;
    onRetry: () => void;
    onNext: () => void;
    moving?: boolean;
    decisionComplete?: boolean;
    checking?: boolean;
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
