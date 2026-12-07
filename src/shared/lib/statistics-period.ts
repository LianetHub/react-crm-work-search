import { ok, type Result, type Source } from '../api/contracts';

export const STATISTICS_ZONE = 'Europe/Kyiv';
export const STATISTICS_PERIODS = ['today', '1', '2', '3', '7', '30'] as const;
export type StatisticsPreset = (typeof STATISTICS_PERIODS)[number];

export interface StatisticsSelection {
  source?: Source | 'all';
  period?: StatisticsPreset;
  date?: string;
}

const calendar = new Intl.DateTimeFormat('en-CA', {
  timeZone: STATISTICS_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

function parts(instant: string | number): Record<string, string> {
  return Object.fromEntries(
    calendar
      .formatToParts(new Date(instant))
      .filter((entry) => entry.type !== 'literal')
      .map((entry) => [
        entry.type,
        entry.type === 'year' ? entry.value.padStart(4, '0') : entry.value,
      ]),
  );
}

export function kyivDate(instant: string | number): string {
  const value = parts(instant);
  return `${value.year}-${value.month}-${value.day}`;
}

export function validCalendarDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000-')) {
    return false;
  }

  if (!Number.isFinite(Date.parse(`${date}T00:00:00Z`))) {
    return false;
  }

  return new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10) === date;
}

export function localMidnight(date: string): string {
  const wall = Date.parse(`${date}T00:00:00.000Z`);
  let guess = wall;

  for (let index = 0; index < 3; index += 1) {
    const value = parts(guess);
    const shown = Date.parse(
      `${value.year}-${value.month}-${value.day}T${value.hour}:${value.minute}:${value.second}.000Z`,
    );
    const delta = wall - shown;
    if (delta === 0) {
      break;
    }
    guess += delta;
  }

  return new Date(guess).toISOString();
}

export function statisticsPeriod(
  selection: StatisticsSelection,
  now: string,
): Result<{ startAt: string; endAt: string }> {
  if (!Number.isFinite(Date.parse(now))) {
    return {
      kind: 'error',
      code: 'validation',
      message: 'Не удалось определить текущее время.',
    };
  }

  const today = kyivDate(now);
  const endAt = new Date(now).toISOString();

  if (selection.date !== undefined) {
    const date = selection.date;

    if (!validCalendarDate(date)) {
      return {
        kind: 'error',
        code: 'validation',
        message: 'Введите существующую дату в формате ДД.ММ.ГГГГ',
      };
    }

    if (date > today) {
      return {
        kind: 'error',
        code: 'validation',
        message: 'Будущую дату выбрать нельзя',
      };
    }

    const next = new Date(Date.parse(`${date}T00:00:00Z`) + 86400000)
      .toISOString()
      .slice(0, 10);

    return ok({
      startAt: localMidnight(date),
      endAt: date === today ? endAt : localMidnight(next),
    });
  }

  const period = selection.period ?? 'today';
  const startAt =
    period === 'today'
      ? localMidnight(today)
      : new Date(Date.parse(now) - Number(period) * 86400000).toISOString();

  return ok({ startAt, endAt });
}

export function statisticsLocation(search: string): StatisticsSelection {
  const params = new URLSearchParams(search);
  const rawSource = params.get('source');
  const source =
    rawSource === 'work'
      ? 'work'
      : rawSource === 'robotaua'
        ? 'robotaua'
        : 'all';

  if (params.has('date')) {
    return { source, date: params.get('date')! };
  }

  const period = params.get('period');
  const isPreset = STATISTICS_PERIODS.includes(period as StatisticsPreset);

  return {
    source,
    period: isPreset ? (period as StatisticsPreset) : 'today',
  };
}

export function statisticsUrl(selection: StatisticsSelection): string {
  const params = new URLSearchParams({ source: selection.source ?? 'all' });

  if (selection.date !== undefined) {
    params.set('date', selection.date);
  } else {
    params.set('period', selection.period ?? 'today');
  }

  return `/admin/statistics?${params}`;
}
