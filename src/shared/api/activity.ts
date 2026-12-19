import { ok, type Result, type AuditEntry } from './contracts';
import type { Operations } from './generated/dto';
import {
    kyivDate,
    validCalendarDate,
    localMidnight,
} from '../lib/statistics-period';

type AuditEvent = NonNullable<
    NonNullable<Operations['admin_audit_logs_list']['input']['query']>['event']
>;

export const AUDIT_EVENT_LABELS = {
    'resume.created': 'Резюме добавлено вручную',
    'resume.imported': 'Резюме получено из источника и добавлено',
    'resume.pending_deleted': 'Неодобренные резюме удалены',
    'resume.approved': 'Резюме одобрено',
    'resume.updated': 'Резюме изменено',
    'resume.rejected': 'Резюме удалено',
    'resume.trashed': 'Резюме отклонено',
    'user.created': 'Аккаунт создан',
    'user.updated': 'Аккаунт изменён',
    'user.password_changed': 'Пароль изменён',
    'city.created': 'Город создан',
    'city.updated': 'Город изменён',
    'parser_instance.started': 'Экземпляр парсера запущен',
    'parser_instance.deleted': 'Экземпляр парсера удалён',
    'robota_account.created': 'Аккаунт Robota.ua добавлен',
    'robota_account.updated': 'Аккаунт Robota.ua изменён',
    'robota_account.deleted': 'Аккаунт Robota.ua удалён',
} satisfies Record<AuditEvent, string>;

export function isAuditEvent(event: string | undefined): event is AuditEvent {
    return Boolean(event && Object.hasOwn(AUDIT_EVENT_LABELS, event));
}

const OBJECT_LABELS: Record<string, string> = {
    resume: 'Резюме',
    city: 'Город',
    user: 'Аккаунт',
    resume_collection: 'Набор резюме',
    parser_instance: 'Экземпляр парсера',
    robota_account: 'Аккаунт Robota.ua',
};

export const eventLabel = (event: string) =>
    isAuditEvent(event) ? AUDIT_EVENT_LABELS[event] : event;

export interface ActivitySelection {
    event?: string;
    from?: string;
    to?: string;
    page?: number;
}

export function activityLocation(search: string): ActivitySelection {
    const params = new URLSearchParams(search);
    const page = Number(params.get('page'));

    return {
        event: isAuditEvent(params.get('event') ?? undefined)
            ? params.get('event')!
            : undefined,
        from: params.has('from') ? params.get('from')! : undefined,
        to: params.has('to') ? params.get('to')! : undefined,
        page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    };
}

export function activityUrl(selection: ActivitySelection): string {
    const params = new URLSearchParams();

    for (const key of ['event', 'from', 'to'] as const) {
        if (selection[key] !== undefined) {
            params.set(key, selection[key]!);
        }
    }

    if (selection.page && selection.page > 1) {
        params.set('page', String(selection.page));
    }

    return params.size ? `/admin/activity?${params}` : '/admin/activity';
}

export function activityPeriod(
    selection: ActivitySelection,
    now: string,
): Result<{ startAt: string; endAt: string }> {
    if (!Number.isFinite(Date.parse(now))) {
        return {
            kind: 'error',
            code: 'validation',
            message: 'Не удалось определить время.',
        };
    }

    const today = kyivDate(now);
    const endAt = new Date(now).toISOString();

    if (selection.from === undefined && selection.to === undefined) {
        return ok({ startAt: localMidnight(today), endAt });
    }

    if (
        !selection.from ||
        !selection.to ||
        !validCalendarDate(selection.from) ||
        !validCalendarDate(selection.to)
    ) {
        return {
            kind: 'error',
            code: 'validation',
            message: 'Выберите существующие даты начала и конца периода.',
        };
    }

    if (selection.from > selection.to) {
        return {
            kind: 'error',
            code: 'validation',
            message: 'Начало периода позже конца.',
        };
    }

    if (selection.to > today) {
        return {
            kind: 'error',
            code: 'validation',
            message: 'Будущую дату выбрать нельзя.',
        };
    }

    const next = new Date(Date.parse(`${selection.to}T00:00:00Z`) + 86400000)
        .toISOString()
        .slice(0, 10);

    return ok({
        startAt: localMidnight(selection.from),
        endAt: selection.to === today ? endAt : localMidnight(next),
    });
}

export function auditTime(value: string): string {
    if (!Number.isFinite(Date.parse(value))) {
        return 'Время недоступно';
    }

    return new Intl.DateTimeFormat('ru-RU', {
        timeZone: 'Europe/Kyiv',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
    })
        .format(new Date(value))
        .replace(',', '');
}

export function auditObject(entry: AuditEntry): string {
    if (entry.objectLabel) {
        return entry.objectLabel;
    }

    const label = OBJECT_LABELS[entry.objectType] ?? entry.objectType;

    return entry.objectId === null ? label : `${label} #${entry.objectId}`;
}
