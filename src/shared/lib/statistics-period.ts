import { ok, type Result, type Source } from '../api/contracts';

export const STATISTICS_ZONE = 'Europe/Kyiv';
export const STATISTICS_PERIODS = ['today', '1', '2', '3', '7', '30'] as const;
export type StatisticsPreset = (typeof STATISTICS_PERIODS)[number];

export interface StatisticsSelection {
    source?: Source | 'all';
    period?: StatisticsPreset;
    date?: string;
    from?: string;
    to?: string;
}

export function statisticsDateLabel(
    selection: StatisticsSelection,
): string | undefined {
    const from = selection.from ?? selection.date;
    const to = selection.to ?? selection.date;
    if (from === undefined && to === undefined) {
        return undefined;
    }
    if (!from || !to) {
        return 'Выбранный период';
    }
    const format = (date: string) => date.split('-').reverse().join('.');

    return from === to ? format(from) : `${format(from)} — ${format(to)}`;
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
                entry.type === 'year'
                    ? entry.value.padStart(4, '0')
                    : entry.value,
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
    return kyivInstant(date, '00:00');
}

export function kyivTime(instant: string | number): string {
    const value = parts(instant);
    return value.hour + ':' + value.minute;
}

export function kyivInstant(date: string, time: string): string {
    const wall = Date.parse(date + 'T' + time + ':00.000Z');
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

    if (
        selection.from !== undefined ||
        selection.to !== undefined ||
        selection.date !== undefined
    ) {
        const from = selection.from ?? selection.date ?? '';
        const to = selection.to ?? selection.date ?? '';

        if (!validCalendarDate(from) || !validCalendarDate(to)) {
            return {
                kind: 'error',
                code: 'validation',
                message: 'Выберите начало и конец периода',
            };
        }

        if (from > to) {
            return {
                kind: 'error',
                code: 'validation',
                message: 'Начало периода должно быть не позже окончания',
            };
        }
        if (to > today) {
            return {
                kind: 'error',
                code: 'validation',
                message: 'Будущую дату выбрать нельзя',
            };
        }

        const next = new Date(Date.parse(`${to}T00:00:00Z`) + 86400000)
            .toISOString()
            .slice(0, 10);

        return ok({
            startAt: localMidnight(from),
            endAt: to === today ? endAt : localMidnight(next),
        });
    }

    const period = selection.period ?? 'today';
    const startAt =
        period === 'today'
            ? localMidnight(today)
            : new Date(
                  Date.parse(now) - Number(period) * 86400000,
              ).toISOString();

    return ok({ startAt, endAt });
}

export function statisticsLocation(search: string): StatisticsSelection {
    const params = new URLSearchParams(search);
    const rawSource = params.get('source');

    function getSource(): 'work' | 'robotaua' | 'all' {
        switch (rawSource) {
            case 'work':
                return 'work';
            case 'robotaua':
                return 'robotaua';
            default:
                return 'all';
        }
    }

    const source = getSource();

    if (params.has('from') || params.has('to')) {
        return {
            source,
            from: params.get('from') ?? '',
            to: params.get('to') ?? '',
        };
    }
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

    if (selection.from !== undefined || selection.to !== undefined) {
        params.set('from', selection.from ?? '');
        params.set('to', selection.to ?? '');
    } else if (selection.date !== undefined) {
        params.set('date', selection.date);
    } else {
        params.set('period', selection.period ?? 'today');
    }

    return `/admin/statistics?${params}`;
}
