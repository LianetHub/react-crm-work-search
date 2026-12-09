export interface CalendarRange {
    from: string | null;
    to: string | null;
}

export interface CalendarCell {
    iso: string;
    label: string;
    outside: boolean;
}

export const WEEKDAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

export const DAY_STEP: Record<string, number> = {
    ArrowLeft: -1,
    ArrowRight: 1,
    ArrowUp: -7,
    ArrowDown: 7,
};

export function calendarDate(year: number, month: number, day: number) {
    const value = new Date(0);
    value.setUTCFullYear(year, month, day);
    value.setUTCHours(0, 0, 0, 0);

    return value;
}

export function toIso(date: Date): string {
    const year = String(date.getUTCFullYear()).padStart(4, '0');
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

export function parseIso(iso: string): Date {
    const parts = iso.split('-');
    const year = Number(parts[0]);
    const month = Number(parts[1]);
    const day = Number(parts[2]);

    return calendarDate(year, month - 1, day);
}

export function addDays(iso: string, amount: number): string {
    const date = parseIso(iso);
    date.setUTCDate(date.getUTCDate() + amount);

    return toIso(date);
}

export function monthTitle(year: number, month: number): string {
    const raw = calendarDate(year, month, 1).toLocaleDateString('ru-RU', {
        timeZone: 'UTC',
        month: 'long',
        year: 'numeric',
    });
    const cleaned = raw.replace(/\s*г\.?$/u, '').trim();

    return cleaned.charAt(0).toLocaleUpperCase('ru-RU') + cleaned.slice(1);
}

export function monthName(year: number, month: number): string {
    const raw = calendarDate(year, month, 1).toLocaleDateString('ru-RU', {
        timeZone: 'UTC',
        month: 'long',
    });

    return raw.charAt(0).toLocaleUpperCase('ru-RU') + raw.slice(1);
}

export function formatNumeric(iso: string): string {
    const parts = iso.split('-');
    const year = parts[0] ?? '';
    const month = parts[1] ?? '';
    const day = parts[2] ?? '';

    return `${day}.${month}.${year}`;
}

export function formatLong(iso: string): string {
    const raw = parseIso(iso).toLocaleDateString('ru-RU', {
        timeZone: 'UTC',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });

    return raw.replace(/\s*г\.?$/u, '').trim();
}

export function buildCells(year: number, month: number): CalendarCell[] {
    const first = calendarDate(year, month, 1);
    const weekday = first.getUTCDay();
    const offset = weekday === 0 ? 6 : weekday - 1;
    const start = calendarDate(year, month, 1 - offset);
    const daysInMonth = calendarDate(year, month + 1, 0).getUTCDate();
    const count = Math.ceil((offset + daysInMonth) / 7) * 7;

    return Array.from({ length: count }, (_, index) => {
        const date = calendarDate(
            start.getUTCFullYear(),
            start.getUTCMonth(),
            start.getUTCDate() + index,
        );

        return {
            iso: toIso(date),
            label: String(date.getUTCDate()),
            outside: date.getUTCMonth() !== month,
        };
    });
}

export function readToday(): string {
    const now = new Date();

    return toIso(
        calendarDate(now.getFullYear(), now.getMonth(), now.getDate()),
    );
}

export function selectionText(args: {
    mode: 'day' | 'range';
    value: string | null | CalendarRange;
}): string {
    if (args.mode === 'day') {
        return typeof args.value === 'string' && args.value
            ? formatNumeric(args.value)
            : '';
    }

    const range = args.value as CalendarRange;
    const { from, to } = range;
    if (from && to) {
        const start = from < to ? from : to;
        const end = from < to ? to : from;

        return `${formatNumeric(start)} — ${formatNumeric(end)}`;
    }

    if (from) {
        return formatNumeric(from);
    }

    if (to) {
        return formatNumeric(to);
    }

    return '';
}
