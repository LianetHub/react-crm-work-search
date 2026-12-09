import type { QueueSummary } from '@/shared/api/contracts';
import type { QueueLocation } from '@/features/queue';
import type { QueueViewState, QueueRow } from '../model';

export interface QueueViewProps {
    state: QueueViewState;
    location: QueueLocation;
    rows: QueueRow[];
    count: number;
    pageCount: number;
    summary?: QueueSummary;
    onChange: (location: QueueLocation) => void;
    onOpen: (id: number) => void;
    onAdd: () => void;
    onClear: () => void;
    onRetry: () => void;
}
