import { describe, expect, it } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { createCandidateCitiesStore } from '../src/features/candidates/model/candidate-cities-store';
import {
    candidateCityOptions,
    candidateCitySelectOptions,
} from '../src/features/candidates/model/candidate-city-options';
import { candidateStatusFilters } from '../src/features/candidates/model/candidate-status-filters';
import { RESUME_STATUS_CODES } from '../src/shared/api/types';

describe('candidate city options', () => {
    it('combines cached pages without mixing accounts or access scopes', () => {
        const client = new QueryClient();
        const store = createCandidateCitiesStore(
            client,
            'client-a',
            'access-a',
        );
        const cachePage = (
            owner: string,
            access: string,
            page: number,
            city: string,
        ) => {
            client.setQueryData(
                ['candidates', owner, 'list', { page }, access],
                {
                    kind: 'ok',
                    data: { items: [{ city }] },
                },
            );
        };

        cachePage('client-a', 'access-a', 1, 'Львів');
        cachePage('client-a', 'access-a', 2, 'Одеса');
        cachePage('client-b', 'access-a', 1, 'Харків');
        cachePage('client-a', 'old-access', 1, 'Дніпро');

        const snapshot = store.getSnapshot();
        expect(snapshot.map((city) => city.label)).toEqual(['Львів', 'Одеса']);
        expect(store.getSnapshot()).toBe(snapshot);

        client.clear();
        expect(store.getSnapshot()).toEqual([]);
    });

    it('collects real names, skips empty cities and deduplicates case only', () => {
        const options = candidateCityOptions([
            { city: null },
            { city: ' ' },
            { city: ' Львів ' },
            { city: 'ЛЬВІВ' },
            { city: 'Киев' },
            { city: 'Київ' },
            { city: 'Кам’янець-Подільський' },
        ]);

        expect(options).toHaveLength(4);
        expect(options.map((option) => option.residenceCity)).toEqual([
            'Кам’янець-Подільський',
            'Киев',
            'Київ',
            'Львів',
        ]);
    });

    it('preserves the selected URL value before its candidates arrive', () => {
        const options = candidateCitySelectOptions([], 'Одеса');

        expect(options).toEqual([
            { value: '', label: 'Все города' },
            { value: 'Одеса', label: 'Одеса' },
        ]);
        expect(
            candidateCitySelectOptions(
                candidateCityOptions([{ city: 'Одеса' }]),
                'Одеса',
            ),
        ).toEqual(options);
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
