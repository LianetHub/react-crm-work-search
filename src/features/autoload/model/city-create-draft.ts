import type { CityInput, Source } from '@/shared/api/contracts';
import { sanitizeAgeInput } from './autoload-draft';

export interface SourceCreateDraft {
  externalId: string;
  ageFrom: string;
  ageTo: string;
  enabled: boolean;
}

export type CityCreateDraft = {
  name: string;
  sources: Record<Source, SourceCreateDraft>;
};

export const emptyCityCreateDraft = (): CityCreateDraft => ({
  name: '',
  sources: {
    work: {
      externalId: '',
      ageFrom: '',
      ageTo: '',
      enabled: false,
    },
    robotaua: {
      externalId: '',
      ageFrom: '',
      ageTo: '',
      enabled: false,
    },
  },
});

const age = (value: string) =>
  value.trim() === '' ? null : /^\d+$/.test(value.trim()) ? Number(value) : NaN;

export function cityCreateInput(draft: CityCreateDraft): CityInput {
  return {
    name: draft.name.trim(),
    sources: {
      work: {
        externalId: draft.sources.work.externalId.trim(),
        ageFrom: age(draft.sources.work.ageFrom),
        ageTo: age(draft.sources.work.ageTo),
        enabled: draft.sources.work.enabled,
      },
      robotaua: {
        externalId: draft.sources.robotaua.externalId.trim(),
        ageFrom: age(draft.sources.robotaua.ageFrom),
        ageTo: age(draft.sources.robotaua.ageTo),
        enabled: draft.sources.robotaua.enabled,
      },
    },
  };
}

export function sanitizeCityIdInput(value: string): string {
  return value.slice(0, 255);
}

export { sanitizeAgeInput };
