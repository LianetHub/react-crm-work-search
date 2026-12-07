import type { City, SourceSettings } from '@/shared/api/contracts';

export const CITY_SOURCES = ['work', 'robotaua'] as const;

export function citySettingsErrors(
  sources: City['sources'],
): Record<string, string> {
  const errors: Record<string, string> = {};

  for (const source of CITY_SOURCES) {
    const settings: SourceSettings = sources[source];

    if (
      settings.ageFrom !== null &&
      (!Number.isInteger(settings.ageFrom) ||
        settings.ageFrom < 14 ||
        settings.ageFrom > 65)
    ) {
      errors[`${source}.ageFrom`] = 'От 14 до 65 лет';
    }

    if (
      settings.ageTo !== null &&
      (!Number.isInteger(settings.ageTo) ||
        settings.ageTo < 29 ||
        settings.ageTo > 65)
    ) {
      errors[`${source}.ageTo`] = 'От 29 до 65 лет';
    }

    if (
      settings.ageFrom !== null &&
      settings.ageTo !== null &&
      settings.ageFrom > settings.ageTo
    ) {
      errors[`${source}.ageTo`] = 'Не меньше нижней границы';
    }

    if (settings.enabled && !settings.externalId.trim()) {
      errors[`${source}.enabled`] = 'Источник не привязан к городу';
    }
  }

  return errors;
}
