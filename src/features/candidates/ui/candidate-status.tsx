import { SelectField } from '@/shared/ui/select-field';
import { resumeStatusEntries } from '@/entities/candidate';
import type { Status } from '@/shared/api/contracts';

export function CandidateStatus({
    id,
    label,
    status,
    pending,
    onChange,
}: {
    id: number;
    label: string;
    status: Status | null | undefined;
    pending?: boolean;
    onChange: (status: Status) => void;
}) {
    const options =
        status === undefined
            ? [{ value: '', label: 'Статус недоступен' }]
            : resumeStatusEntries().map(({ code, label }) => ({
                  value: code,
                  label,
              }));
    return (
        <SelectField
            id={`candidate-status-${id}`}
            label={label}
            value={status === null ? 'new' : (status ?? '')}
            disabled={pending || status === undefined}
            options={options}
            onChange={(value) => {
                if (value) {
                    onChange(value as Status);
                }
            }}
        />
    );
}
