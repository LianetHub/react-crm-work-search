import {
    type StatisticsSelection,
    type StatisticsPreset,
} from '@/shared/lib/statistics-period';
import type { StatisticsSnapshot } from '@/shared/api/statistics';
import type { Source } from '@/shared/api/contracts';

export interface StatisticsViewProps {
    updating?: boolean;
    state: 'ready' | 'loading' | 'empty' | 'error' | 'offline' | 'unavailable';
    selection: StatisticsSelection;
    snapshot?: StatisticsSnapshot;
    now: string;
    periodLabel: string;
    zoneLabel: string;
    desktopPeriodLabel: string;
    message?: string;
    initialCalendarOpen?: boolean;
    onSource: (source: Source | 'all') => void;
    onPeriod: (period: StatisticsPreset) => void;
    onRange: (from: string, to: string) => void;
    onRetry: () => void;
}
