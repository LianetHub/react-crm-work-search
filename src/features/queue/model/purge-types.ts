import type { PurgePreview, Source } from '@/shared/api/contracts';

export type PurgeState =
    | 'preview'
    | 'confirm'
    | 'purging'
    | 'purge-error'
    | 'conflict'
    | 'unavailable';

export interface PurgeDialogProps {
    state: PurgeState;
    preview?: PurgePreview;
    sources: readonly Source[];
    onClose: () => void;
    onConfirm: () => void;
    message?: string;
}
