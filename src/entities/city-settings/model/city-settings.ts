import type { City, SourceSettings } from '@/shared/api/contracts';

export const CITY_SOURCES = ['work', 'robotaua'] as const;

const AGE_FROM_MIN = 14;
const AGE_FROM_MAX = 65;
const AGE_TO_MIN = 29;
const AGE_TO_MAX = 65;

export function citySettingsErrors(
    sources: City['sources'],
): Record<string, string> {
    const errors: Record<string, string> = {};

    for (const source of CITY_SOURCES) {
        const settings: SourceSettings = sources[source];

        if (
            settings.ageFrom !== null &&
            (!Number.isInteger(settings.ageFrom) ||
                settings.ageFrom < AGE_FROM_MIN ||
                settings.ageFrom > AGE_FROM_MAX)
        ) {
            errors[`${source}.ageFrom`] =
                `От ${AGE_FROM_MIN} до ${AGE_FROM_MAX} лет`;
        }

        if (
            settings.ageTo !== null &&
            (!Number.isInteger(settings.ageTo) ||
                settings.ageTo < AGE_TO_MIN ||
                settings.ageTo > AGE_TO_MAX)
        ) {
            errors[`${source}.ageTo`] = `От ${AGE_TO_MIN} до ${AGE_TO_MAX} лет`;
        }

        if (
            settings.ageFrom !== null &&
            settings.ageTo !== null &&
            settings.ageFrom > settings.ageTo
        ) {
            errors[`${source}.ageTo`] = 'Не меньше нижней границы';
        }
    }

    return errors;
}
