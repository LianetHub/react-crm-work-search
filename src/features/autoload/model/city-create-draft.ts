import type { City, CityInput, Source } from '@/shared/api/contracts';
import { cityDraft, sanitizeAgeInput } from './autoload-draft';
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

export const REMOTE_NAME = 'Удалённая работа — вся Украина';

export function isNationwide(city: City) {
    return (
        city.sources.work.externalId === 'remote' ||
        (!city.sources.work.externalId &&
            /^(уд\. работа|удал[ёе]нная работа(?: — вся украина)?)$/iu.test(
                city.name.trim(),
            ))
    );
}

export function nationwideDraft(city?: City): CityCreateDraft {
    const sources = city ? cityDraft(city) : emptyCityCreateDraft().sources;
    return {
        name: city?.name ?? REMOTE_NAME,
        sources: {
            work: { ...sources.work, remote: true },
            robotaua: { ...sources.robotaua, remote: true },
        },
    };
}

const age = (value: string) => {
    if (value.trim() === '') {
        return null;
    }
    if (/^\d+$/.test(value.trim())) {
        return Number(value);
    }

    return NaN;
};

export function cityCreateInput(
    draft: CityCreateDraft,
    nationwide?: { robotaId: string },
): CityInput {
    const externalId = nationwide ? 'remote' : citySourceId(draft.name);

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
                externalId: nationwide
                    ? nationwide.robotaId.trim()
                    : externalId,
                ageFrom: age(draft.sources.robotaua.ageFrom),
                ageTo: age(draft.sources.robotaua.ageTo),
                enabled: draft.sources.robotaua.enabled,
                remote: draft.sources.robotaua.remote,
            },
        },
    };
}

export { sanitizeAgeInput };
