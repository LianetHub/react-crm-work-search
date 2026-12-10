import { type ReactNode } from 'react';
import type {
    Candidate,
    CityOption,
    Page,
    Status,
} from '@/shared/api/contracts';
import type { CandidateLocation } from '@/app/candidate-location';
import type { ListState } from '../model/types';

export interface CandidateListViewProps {
    state: CandidateLocation;
    page?: Page<Candidate>;
    status: ListState;
    cities: CityOption[];
    counts?: Record<Status, number>;
    countsLoading?: boolean;
    onUpdate: (patch: Partial<CandidateLocation>) => void;
    onFilter: (patch: Partial<CandidateLocation>) => void;
    onOpen: (id: number, full?: boolean) => void;
    onRetry: () => void;
    changingPage?: boolean;
    pageSkeleton?: boolean;
    preview?: ReactNode;
    notices?: ReactNode;
    summaries?: Record<number, string>;
}
