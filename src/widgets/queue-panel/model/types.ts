import type { Candidate } from '@/shared/api/contracts';

export type QueueViewState =
    | 'ready'
    | 'loading'
    | 'empty'
    | 'error'
    | 'offline'
    | 'unavailable';

export interface QueueRow {
    candidate: Candidate;
    arrival: string;
    meta: string;
}
