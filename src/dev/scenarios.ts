import type { Scenario } from '../shared/mocks/services';

/** Coverage links, NOT implemented/approved screen tests. Updated per screen stage. */
export const candidateScenarios: {
  value: Scenario;
  label: string;
  cases: readonly string[];
}[] = [
  {
    value: 'success',
    label: 'Данные',
    cases: ['screen-70-5080', 'screen-97-18108'],
  },
  {
    value: 'loading',
    label: 'Загрузка',
    cases: ['screen-91-8662', 'screen-91-8933'],
  },
  {
    value: 'empty',
    label: 'Пусто',
    cases: ['screen-91-12220', 'screen-91-12450'],
  },
  {
    value: 'error',
    label: 'Ошибка сервера',
    cases: ['screen-70-5671', 'screen-97-18312'],
  },
  {
    value: 'offline',
    label: 'Нет соединения',
    cases: ['screen-91-12840', 'screen-91-13070'],
  },
  { value: 'conflict', label: 'Конфликт', cases: [] },
];
