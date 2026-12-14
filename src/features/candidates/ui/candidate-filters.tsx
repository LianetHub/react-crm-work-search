import { TextField } from '@/shared/ui/text-field';
import { Text } from '@/shared/ui/typography';
import { useState } from 'react';
import { CheckIcon } from '@phosphor-icons/react';
import { Dialog } from '@/shared/ui/dialog';
import { SelectField } from '@/shared/ui/select-field';
import { CandidateCityFilter } from './candidate-city-filter';
import { Segmented } from '@/shared/ui/segmented';
import { resumeStatusEntries } from '@/entities/candidate';
import type { CandidateLocation } from '@/app/candidate-location';
import type { Status } from '@/shared/api/contracts';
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
    onClose: () => void;
    onApply: (value: CandidateLocation) => void;
}) {
    const [draft, setDraft] = useState(state);
    const invalid =
        draft.ageFrom !== undefined &&
        draft.ageTo !== undefined &&
        draft.ageFrom > draft.ageTo;

    return (
        <Dialog
            presentation="sheet"
            title="Фильтры"
            cancelLabel="Сбросить"
            confirmLabel="Применить"
            confirmDisabled={invalid}
            confirmIcon={
                <CheckIcon className="crm-element crm-icon" size={20} />
            }
            onClose={onClose}
            onCancel={() =>
                setDraft({
                    ...draft,
                    source: 'all',
                    statuses: [],
                    cityIds: undefined,
                    ageFrom: undefined,
                    ageTo: undefined,
                    gender: undefined,
                })
            }
            onConfirm={() =>
                onApply({
                    ...draft,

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
                                cityIds: undefined,
                            })
                        }
                    />
                </div>
                <CandidateCityFilter
                    source={draft.source}
                    hideLabel={false}
                    value={draft.cityIds}
                    onChange={(cityIds) => setDraft({ ...draft, cityIds })}
                />
                <div className={styles.ageRange}>
                    {(['ageFrom', 'ageTo'] as const).map((key) => (
                        <TextField
                            key={key}
                            id={'filter-' + key}
                            label={
                                key === 'ageFrom' ? 'Возраст от' : 'Возраст до'
                            }
                            inputMode="numeric"
                            value={draft[key]?.toString() ?? ''}
                            onChange={(raw) => {
                                if (/^\d{0,3}$/.test(raw)) {
                                    setDraft({
                                        ...draft,
                                        [key]: raw ? Number(raw) : undefined,
                                    });
                                }
                            }}
                        />
                    ))}
                </div>
                {invalid && (
                    <span role="alert" className={styles.rangeError}>
                        Минимальный возраст больше максимального
                    </span>
                )}
                <SelectField
                    id="filter-gender"
                    label="Пол"
                    value={draft.gender ?? ''}
                    options={[
                        { value: '', label: 'Любой' },
                        { value: 'male', label: 'Мужской' },
                        { value: 'female', label: 'Женский' },
                    ]}
                    onChange={(gender) =>
                        setDraft({
                            ...draft,
                            gender:
                                gender === 'male' || gender === 'female'
                                    ? gender
                                    : undefined,
                        })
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
