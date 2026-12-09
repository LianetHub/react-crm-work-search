import { Text } from '@/shared/ui/typography';
import { useState } from 'react';
import { CheckIcon } from '@phosphor-icons/react';
import { Dialog } from '@/shared/ui/dialog';
import { SelectField } from '@/shared/ui/select-field';
import { TextField } from '@/shared/ui/text-field';
import { Segmented } from '@/shared/ui/segmented';
import { resumeStatusEntries } from '@/entities/candidate';
import type { CandidateLocation } from '@/app/candidate-location';
import type { CityOption, Status } from '@/shared/api/contracts';
import { candidateRowsStyles as styles } from '@/widgets/candidate-rows/styles';

const SOURCE_OPTIONS = [
    { value: 'all', label: 'Все источники' },
    { value: 'work', label: 'Work.ua' },
    { value: 'robotaua', label: 'Robota.ua' },
];
export function CandidateFilters({
    state,
    onClose,
    onApply,
}: {
    state: CandidateLocation;
    cities: CityOption[];
    onClose: () => void;
    onApply: (value: CandidateLocation) => void;
}) {
    const [draft, setDraft] = useState(state);

    return (
        <Dialog
            presentation="sheet"
            title="Фильтры"
            cancelLabel="Сбросить"
            confirmLabel="Применить"
            confirmIcon={
                <CheckIcon className="crm-element crm-icon" size={20} />
            }
            onClose={onClose}
            onCancel={() =>
                setDraft({
                    ...draft,
                    source: 'all',
                    statuses: [],
                    city: undefined,
                })
            }
            onConfirm={() =>
                onApply({
                    ...draft,
                    city: draft.city?.trim() || undefined,
                    page: 1,
                    selected: undefined,
                })
            }
        >
            <div className={`crm-element crm-layout ${styles.filterFields}`}>
                <Text as="p" className="crm-element crm-text">
                    Выберите условия и примените их к списку
                </Text>
                <div
                    className={`crm-element crm-layout ${styles.filterSources}`}
                >
                    <Text as="p" className="crm-element crm-text">
                        Источник
                    </Text>
                    <Segmented
                        label="Источник"
                        value={draft.source}
                        options={SOURCE_OPTIONS.map((option) => ({
                            ...option,
                            label:
                                option.value === 'all' ? 'Все' : option.label,
                        }))}
                        onChange={(source) =>
                            setDraft({
                                ...draft,
                                source: source as CandidateLocation['source'],
                            })
                        }
                    />
                </div>
                <TextField
                    id="filter-city"
                    label="Город"
                    value={draft.city ?? ''}
                    placeholder="Все города"
                    hint="Укажите полное название как в резюме, например Київ. Пустое поле — все города."
                    clearable
                    onChange={(city) =>
                        setDraft({ ...draft, city: city || undefined })
                    }
                />
                <SelectField
                    id="filter-status"
                    label="Статус"
                    value={
                        draft.statuses.length === 1 ? draft.statuses[0]! : ''
                    }
                    options={[
                        { value: '', label: 'Все статусы' },
                        ...resumeStatusEntries().map(({ code, label }) => ({
                            value: code,
                            label,
                        })),
                    ]}
                    onChange={(status) =>
                        setDraft({
                            ...draft,
                            statuses: status ? [status as Status] : [],
                        })
                    }
                />
            </div>
        </Dialog>
    );
}
