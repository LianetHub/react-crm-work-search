import type { CityInput, Source } from '@/shared/api/contracts';
import { sanitizeAgeInput } from './autoload-draft';
import { citySourceId } from '../lib/city-source-id';

export interface SourceCreateDraft {
    ageFrom: string;
    ageTo: string;
    enabled: boolean;
    remote: boolean;
}

export type CityCreateDraft = {
    name: string;
    sources: Record<Source, SourceCreateDraft>;
};

export const emptyCityCreateDraft = (): CityCreateDraft => ({
    name: '',
    sources: {
        work: {
            ageFrom: '',
            ageTo: '',
            enabled: false,
            remote: false,
        },
        robotaua: {
            ageFrom: '',
            ageTo: '',
            enabled: false,
            remote: false,
        },
    },
});

const age = (value: string) => {
    if (value.trim() === '') {
        return null;
    }
    if (/^\d+$/.test(value.trim())) {
        return Number(value);
    }

    return NaN;
};

export function cityCreateInput(draft: CityCreateDraft): CityInput {
    const externalId = citySourceId(draft.name);

    return {
        name: draft.name.trim(),
        sources: {
            work: {
                externalId,
                ageFrom: age(draft.sources.work.ageFrom),
                ageTo: age(draft.sources.work.ageTo),
                enabled: draft.sources.work.enabled,
                remote: draft.sources.work.remote,
            },
            robotaua: {
                externalId,
                ageFrom: age(draft.sources.robotaua.ageFrom),
                ageTo: age(draft.sources.robotaua.ageTo),
                enabled: draft.sources.robotaua.enabled,
                remote: draft.sources.robotaua.remote,
            },
        },
    };
}

export { sanitizeAgeInput };
