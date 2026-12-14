import type { FC } from 'react';
import type { Status } from '@/shared/api/contracts';
import { Chip } from '@/shared/ui/chip';
import { candidateStatusFilters } from '../model/candidate-status-filters';

interface CandidateStatusFiltersProps {
    className?: string;
    counts?: Partial<Record<Status, number>>;
    loading: boolean;
    selected: Status[];
    onChange: (statuses: Status[]) => void;
}

export const CandidateStatusFilters: FC<CandidateStatusFiltersProps> = ({
    className,
    counts,
    loading,
    selected,
    onChange,
}) => {
    const entries = candidateStatusFilters(counts, loading);

    if (!entries.length) {
        return null;
    }

    return (
        <div className={className} role="group" aria-label="Статусы кандидатов">
            <Chip
                appearance="status"
                label="Все"
                isSelected={!selected.length}
                onClick={() => onChange([])}
            />
            {entries.map(({ code, label }) => (
                <Chip
                    key={code}
                    appearance="status"
                    label={label}
                    count={counts?.[code]}
                    countLoading={loading}
                    isSelected={selected.includes(code)}
                    onClick={() =>
                        onChange(
                            selected.length === 1 && selected[0] === code
                                ? []
                                : [code],
                        )
                    }
                />
            ))}
        </div>
    );
};
