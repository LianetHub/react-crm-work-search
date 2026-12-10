import type { Candidate } from '@/shared/api/contracts';
import type { ImportState } from '../model';

export type Resume = Candidate;

export interface ImportViewProps {
    state: ImportState;
    url: string;
    phone: string;
    candidate?: Resume;
    error?: string;
    warning?: string;
    stale?: boolean;
    onUrl: (value: string) => void;
    onPhone: (value: string) => void;
    onLoad: () => void;
    onAdd: () => void;
    onCancel: () => void;
    onOpen: () => void;
}
