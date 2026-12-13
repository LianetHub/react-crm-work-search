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
    const active: Status[] = [
        'new',
        'no_answer',
        'callback',
        'interview',
        'rejected',
        'blacklist',
        'wrong_number',
        'not_relevant',
    ];
    const options: { value: string; label: string; disabled?: boolean }[] =
        status === undefined
            ? [{ value: '', label: 'Статус недоступен' }]
            : resumeStatusEntries()
                  .filter(
                      ({ code }) => active.includes(code) || code === status,
                  )
                  .map(({ code, label }) => ({
                      value: code,
                      disabled: !active.includes(code),
                      label,
                  }));

    if (status === null) {
        options.unshift({
            value: '',
            label: 'Статус не задан',
            disabled: true,
        });
    }
    return (
        <SelectField
            id={`candidate-status-${id}`}
            label={label}
            value={status ?? ''}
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
