export const CALLBACK_REMINDER_PRESETS = [
    { id: '15m', label: 'Через 15 минут', minutes: 15 },
    { id: '30m', label: 'Через 30 минут', minutes: 30 },
    { id: '1h', label: 'Через 1 час', minutes: 60 },
    { id: 'tomorrow10', label: 'Завтра в 10:00' },
] as const;

export type CallbackReminderPresetId =
    (typeof CALLBACK_REMINDER_PRESETS)[number]['id'];

export type CallbackReminderSelection =
    | { kind: 'preset'; id: CallbackReminderPresetId }
    | { kind: 'custom'; dueAt: string };

export const CALLBACK_TIME_MINUTE_STEP = 5;

export function isCallbackReminderPresetId(
    value: string,
): value is CallbackReminderPresetId {
    return CALLBACK_REMINDER_PRESETS.some((preset) => preset.id === value);
}

function pad(value: number): string {
    return String(value).padStart(2, '0');
}

export function defaultCallbackCustomDate(now = new Date()): string {
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function roundCallbackMinutes(
    minutes: number,
    step = CALLBACK_TIME_MINUTE_STEP,
): number {
    const rounded = Math.round(minutes / step) * step;
    if (rounded >= 60) {
        return 0;
    }
    if (rounded < 0) {
        return 0;
    }

    return rounded;
}

export function normalizeCallbackTime(
    hours: number,
    minutes: number,
): string | null {
    if (
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
    ) {
        return null;
    }

    return `${pad(hours)}:${pad(minutes)}`;
}

export function defaultCallbackCustomTime(now = new Date()): string {
    const due = new Date(now.getTime() + 15 * 60_000);
    let hours = due.getHours();
    const minutes = roundCallbackMinutes(due.getMinutes());

    if (minutes === 0 && due.getMinutes() > 55) {
        hours = (hours + 1) % 24;
    }

    return normalizeCallbackTime(hours, minutes) ?? '00:00';
}

export function parseCallbackTime(value: string): {
    hours: number;
    minutes: number;
} | null {
    if (!/^\d{2}:\d{2}$/.test(value)) {
        return null;
    }

    const [hours, minutes] = value.split(':').map(Number);
    if (
        hours === undefined ||
        minutes === undefined ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
    ) {
        return null;
    }

    return { hours, minutes };
}

export function callbackReminderFromDateTime(
    date: string,
    time: string,
): Date | null {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return null;
    }

    const parsedTime = parseCallbackTime(time);
    if (!parsedTime) {
        return null;
    }

    const [year, month, day] = date.split('-').map(Number);

    if (year === undefined || month === undefined || day === undefined) {
        return null;
    }

    const due = new Date(
        year,
        month - 1,
        day,
        parsedTime.hours,
        parsedTime.minutes,
        0,
        0,
    );

    return Number.isFinite(due.getTime()) ? due : null;
}

export function callbackReminderDueAt(
    presetId: CallbackReminderPresetId,
    now = new Date(),
): Date {
    if (presetId === 'tomorrow10') {
        const due = new Date(now);
        due.setDate(due.getDate() + 1);
        due.setHours(10, 0, 0, 0);

        return due;
    }

    const preset = CALLBACK_REMINDER_PRESETS.find(
        (entry) => entry.id === presetId,
    );
    const minutes = preset && 'minutes' in preset ? preset.minutes : 15;

    return new Date(now.getTime() + minutes * 60_000);
}

export function resolveCallbackReminderDue(
    selection: CallbackReminderSelection,
    now = new Date(),
): Date | null {
    if (selection.kind === 'custom') {
        const due = new Date(selection.dueAt);

        return Number.isFinite(due.getTime()) ? due : null;
    }

    return callbackReminderDueAt(selection.id, now);
}

export function formatCallbackReminderDue(dueAt: string | Date): string {
    const date = dueAt instanceof Date ? dueAt : new Date(dueAt);

    if (!Number.isFinite(date.getTime())) {
        return 'время не указано';
    }

    const now = new Date();
    const today = now.toDateString();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const time = date.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
    });

    if (date.toDateString() === today) {
        return `сегодня, ${time}`;
    }

    if (date.toDateString() === tomorrow.toDateString()) {
        return `завтра, ${time}`;
    }

    return `${date.toLocaleDateString('ru-RU')}, ${time}`;
}

export function formatCallbackReminderChip(dueAt: string | Date): string {
    const date = dueAt instanceof Date ? dueAt : new Date(dueAt);

    if (!Number.isFinite(date.getTime())) {
        return 'Своё время';
    }

    const now = new Date();
    const today = now.toDateString();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const time = date.toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit',
    });

    if (date.toDateString() === today) {
        return `Сегодня, ${time}`;
    }

    if (date.toDateString() === tomorrow.toDateString()) {
        return `Завтра, ${time}`;
    }

    const dayMonth = date.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'short',
    });

    return `${dayMonth}, ${time}`;
}

export function callbackReminderTitle(fullName: string | null): string {
    const name = fullName?.trim() || 'кандидат без имени';

    return `Перезвон: ${name}`;
}

export function callbackReminderBody(dueAt: string): string {
    return `Напоминание на ${formatCallbackReminderDue(dueAt)}`;
}
