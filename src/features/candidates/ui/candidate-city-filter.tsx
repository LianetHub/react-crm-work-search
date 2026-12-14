import type { FC } from 'react';
import type { Candidate, Source } from '@/shared/api/contracts';
import { SelectField } from '@/shared/ui/select-field';
import { Button } from '@/shared/ui/button';
import {
    candidateCityOptions,
    citySummary,
} from '../model/candidate-city-options';
import { useCandidateCities } from '../model/use-candidate-cities';

interface CandidateCityFilterProps {
    source?: Source | 'all';
    value?: number[];
    onChange: (cities?: number[]) => void;
    hideLabel?: boolean;
}

export const CandidateCityFilter: FC<CandidateCityFilterProps> = ({
    source,
    value = [],
    onChange,
    hideLabel = true,
}) => {
    const { cities, failed, loading, retry } = useCandidateCities();
    const options = candidateCityOptions(cities, source);
    if (failed) {
        return (
            <Button variant="secondary" onClick={retry}>
                Загрузить города повторно
            </Button>
        );
    }
    const emptyLabel = options.length ? 'Все города' : 'Нет активных городов';
    const allLabel = loading ? 'Загрузка городов…' : emptyLabel;
    return (
        <SelectField
            id={hideLabel ? 'candidate-city' : 'filter-city'}
            label="Город поиска"
            hideLabel={hideLabel}
            menuAlign="end"
            value={String(value[0] ?? '')}
            selectedValues={value.length ? value.map(String) : ['']}
            summary={
                value.length > 1
                    ? 'Городов выбрано — ' + value.length
                    : citySummary(cities, value) || allLabel
            }
            disabled={!options.length && !value.length}
            options={[{ value: '', label: 'Все города' }, ...options]}
            onChange={(raw) => {
                const id = Number(raw);
                if (!id) {
                    onChange();
                    return;
                }
                const next = value.includes(id)
                    ? value.filter((current) => current !== id)
                    : [...value, id];
                onChange(next.length ? next : undefined);
            }}
        />
    );
};

interface SearchCityFieldProps {
    id: string;
    source?: Candidate['source'];
    value?: number | null;
    onChange: (id: number) => void;
    disabled?: boolean;
    error?: string;
    required?: boolean;
}
export const SearchCityField: FC<SearchCityFieldProps> = ({
    source,
    value,
    id,
    disabled,
    onChange,
    error,
    required,
}) => {
    const { cities, failed, loading, retry } = useCandidateCities();
    const options = candidateCityOptions(cities, source);
    if (failed) {
        return (
            <Button variant="secondary" onClick={retry}>
                Загрузить города повторно
            </Button>
        );
    }
    function getPlaceholder() {
        if (loading) {
            return 'Загрузка городов…';
        }
        if (!source) {
            return 'Сначала укажите ссылку';
        }
        if (!options.length) {
            return 'Нет активных городов';
        }
        return value ? 'Город недоступен' : 'Выберите город';
    }
    const placeholder = getPlaceholder();
    return (
        <SelectField
            id={id}
            label="Город поиска"
            required={required}
            value={
                options.some((o) => o.value === String(value))
                    ? String(value)
                    : ''
            }
            options={
                value && options.some((o) => o.value === String(value))
                    ? options
                    : [
                          { value: '', label: placeholder, disabled: true },
                          ...options,
                      ]
            }
            disabled={disabled || !source || !options.length}
            error={error}
            onChange={(raw) => onChange(Number(raw))}
        />
    );
};
