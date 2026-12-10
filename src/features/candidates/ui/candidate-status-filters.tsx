import type { FC } from 'react';
import type { Status } from '@/shared/api/contracts';
import { Chip } from '@/shared/ui/chip';
import { candidateStatusFilters } from '../model/candidate-status-filters';

interface CandidateStatusFiltersProps {
    counts?: Partial<Record<Status, number>>;
    loading: boolean;
    selected: Status[];
    onChange: (statuses: Status[]) => void;
}

export const CandidateStatusFilters: FC<CandidateStatusFiltersProps> = ({
    counts,
    loading,
    selected,
    onChange,
}) => {
    const entries = candidateStatusFilters(counts, loading);

    return (
        <>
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
        </>
    );
};
