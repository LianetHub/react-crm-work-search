import type { City, Source } from '@/shared/api/contracts';

export interface SourceDraft {
    ageFrom: string;
    ageTo: string;
    enabled: boolean;
    remote: boolean;
}

export type CityDraft = Record<Source, SourceDraft>;

/** Digits only, up to 3 characters (schema bounds checked on save). */
export function sanitizeAgeInput(value: string): string {
    return value.replace(/\D/g, '').slice(0, 3);
}

export const cityDraft = (c: City): CityDraft => ({
    work: {
        ageFrom: c.sources.work.ageFrom?.toString() ?? '',
        ageTo: c.sources.work.ageTo?.toString() ?? '',
        enabled: c.sources.work.enabled,
        remote: c.sources.work.remote,
    },
    robotaua: {
        ageFrom: c.sources.robotaua.ageFrom?.toString() ?? '',
        ageTo: c.sources.robotaua.ageTo?.toString() ?? '',
        enabled: c.sources.robotaua.enabled,
        remote: c.sources.robotaua.remote,
    },
});
