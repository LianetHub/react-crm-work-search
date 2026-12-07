import type { CatalogCityOption } from '../api/contracts';
// Explicit synthetic identifiers. They must never be sent to a real API.
export const DEMO_CITY_CATALOG: CatalogCityOption[] = [
  {
    key: 'demo-dnipro',
    name: 'Днепр',
    sources: { work: 'demo-work-dnipro', robotaua: 'demo-robota-dnipro' },
  },
  {
    key: 'demo-kyiv',
    name: 'Киев',
    sources: { work: 'demo-work-kyiv', robotaua: 'demo-robota-kyiv' },
  },
  {
    key: 'demo-lviv',
    name: 'Львов',
    sources: { work: 'demo-work-lviv', robotaua: 'demo-robota-lviv' },
  },
  {
    key: 'demo-odesa',
    name: 'Одесса',
    sources: { work: 'demo-work-odesa', robotaua: 'demo-robota-odesa' },
  },
  {
    key: 'demo-kharkiv',
    name: 'Харьков',
    sources: { work: 'demo-work-kharkiv', robotaua: 'demo-robota-kharkiv' },
  },
];
