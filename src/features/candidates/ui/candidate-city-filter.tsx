import type { FC } from 'react';
import type { CityOption } from '@/shared/api/contracts';
import { SelectField } from '@/shared/ui/select-field';
import { candidateCitySelectOptions } from '../model/candidate-city-options';

interface CandidateCityFilterProps {
    cities: CityOption[];
    value?: string;
    onChange: (city: string | undefined) => void;
    hideLabel?: boolean;
}

export const CandidateCityFilter: FC<CandidateCityFilterProps> = ({
    cities,
    value,
    onChange,
    hideLabel = true,
}) => (
    <SelectField
        id={hideLabel ? 'candidate-city' : 'filter-city'}
        label="Город"
        hideLabel={hideLabel}
        menuAlign="end"
        value={value ?? ''}
        options={candidateCitySelectOptions(cities, value)}
        onChange={(city) => onChange(city || undefined)}
    />
);
