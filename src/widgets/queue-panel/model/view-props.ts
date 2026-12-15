import type { PendingCity } from '@/shared/api/contracts';
import type { QueueLocation } from '@/features/queue';
import type { QueueViewState, QueueRow } from '../model';

export interface QueueViewProps {
    state: QueueViewState;
    location: QueueLocation;
    rows: QueueRow[];
    count: number;
    pageCount: number;
    city?: PendingCity;
    cities: PendingCity[];
    onCity: (id: number) => void;
    onChange: (location: QueueLocation) => void;
    onOpen: (id: number) => void;
    onAdd: () => void;
    onPurge: () => void;
    onRetry: () => void;
}
