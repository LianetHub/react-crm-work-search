import type { ReactNode } from 'react';
import type { CandidatePreviewProps } from '@/widgets/candidate-preview/types';

export interface CandidateCardProps extends CandidatePreviewProps {
    loadingNext?: boolean;
    showSkeleton?: boolean;
    variant?: 'card' | 'carousel';
    header?: ReactNode;
    footer?: ReactNode;
    context?: string;
    onBack: () => void;
    contactFeedback?: ReactNode;
    accessLabel?: string;
    email?: string | null;
    skills?: string | null;
}

export interface CandidateCardHeaderProps {
    name: string;
    source?: string;
    onBack: () => void;
    accessLabel?: string;
}

export interface CandidateCardStateProps {
    loading: boolean;
    title: string;
    name: string;
    source?: string;
    onBack: () => void;
    onRetry: () => void;
    accessLabel?: string;
}
