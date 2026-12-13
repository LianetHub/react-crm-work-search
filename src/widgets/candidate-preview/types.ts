import type { ReactNode } from 'react';
import type { Candidate, Status } from '@/shared/api/contracts';

export interface CandidatePreviewProps {
    candidate: Candidate;
    city: string;
    status: Status | null | undefined;
    note: string;
    experienceTitle?: string;
    phoneLabel?: string;
    onStatus: (value: Status) => void;
    onNote: (value: string) => void;
    onSave: () => void;
    onCopy: () => void;
    onContact?: (service: 'telegram' | 'whatsapp' | 'viber') => void;
    onFull?: () => void;
    saving?: boolean;
    statusPending?: boolean;
    noteDisabled?: boolean;
    saveDisabled?: boolean;
    feedback?: ReactNode;
    reminderVisible?: boolean;
    reminderOpen?: boolean;
    reminderPending?: boolean;
    reminderScheduledLabel?: string;
    reminderError?: string;
    onRetryReminder?: () => void;
    onOpenReminder?: () => void;
    onCloseReminder?: () => void;
    onScheduleReminder?: (dueAt: string | null) => void;
}
