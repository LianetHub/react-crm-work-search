import type { CityOption } from '../src/shared/api/contracts';
import { describe, expect, it } from 'vitest';
import {
    candidateCityOptions,
    citySummary,
    candidateCityLabel,
} from '../src/features/candidates/model/candidate-city-options';
import { candidateStatusFilters } from '../src/features/candidates/model/candidate-status-filters';
import { RESUME_STATUS_CODES } from '../src/shared/api/types';

describe('candidate city options', () => {
    it('shows only cities enabled for the selected source including empty and remote regions', () => {
        const cities: CityOption[] = [
            { id: 1, label: 'Київ', sources: ['work'] },
            { id: 2, label: 'Уд. Работа', sources: ['robotaua', 'work'] },
        ];
        expect(candidateCityOptions(cities)).toHaveLength(2);
        expect(candidateCityOptions(cities, 'robotaua')).toEqual([
            { value: '2', label: 'Уд. Работа' },
        ]);
        expect(citySummary(cities, [1, 2])).toBe('Київ, Уд. Работа');
        expect(candidateCityLabel('Львів', 'Київ')).toBe(
            'Львів (поиск — Київ)',
        );
        expect(candidateCityLabel('Львів', 'Львів')).toBe('Львів');
    });
});
describe('candidate status filters', () => {
    it('shows placeholders until counts arrive and hides missing or empty counts', () => {
        expect(candidateStatusFilters(undefined, true)).toHaveLength(
            RESUME_STATUS_CODES.length,
        );
        expect(candidateStatusFilters(undefined, false)).toEqual([]);
        expect(candidateStatusFilters({}, false)).toEqual([]);
        expect(
            candidateStatusFilters({ viewed: 0, callback: 12 }, false).map(
                (entry) => entry.code,
            ),
        ).toEqual(['callback']);
    });

    it('keeps only known positive categories while refreshing counts', () => {
        expect(
            candidateStatusFilters({ viewed: 0, callback: 12 }, true).map(
                (entry) => entry.code,
            ),
        ).toEqual(['callback']);
    });
});
