import type { City, Source } from '@/shared/api/contracts';
export interface SourceDraft {
  ageFrom: string;
  ageTo: string;
  enabled: boolean;
}
export type CityDraft = Record<Source, SourceDraft>;
export const cityDraft = (c: City): CityDraft => ({
  work: {
    ageFrom: c.sources.work.ageFrom?.toString() ?? '',
    ageTo: c.sources.work.ageTo?.toString() ?? '',
    enabled: c.sources.work.enabled,
  },
  robotaua: {
    ageFrom: c.sources.robotaua.ageFrom?.toString() ?? '',
    ageTo: c.sources.robotaua.ageTo?.toString() ?? '',
    enabled: c.sources.robotaua.enabled,
  },
});
