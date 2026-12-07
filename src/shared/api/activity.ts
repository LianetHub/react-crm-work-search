import { ok, type Result, type AuditEntry } from './contracts';
import {
  kyivDate,
  validCalendarDate,
  localMidnight,
} from '../lib/statistics-period';

export const AUDIT_EVENT_LABELS: Record<string, string> = {
  'settings.support': 'Изменён контакт поддержки',
  'settings.bot': 'Изменено подключение Telegram',
  'settings.direction': 'Изменено направление Telegram',
  'resume.created': 'Резюме добавлено вручную',
  'resume.imported': 'Резюме импортировано',
  'resume.pending_deleted': 'Очищена выгрузка',
  'resume.approved': 'Одобрено вручную',
  'resume.rejected': 'Резюме отклонено и удалено',
  'resume.trashed': 'Резюме отклонено',
  'resume.skip': 'Резюме пропущено',
  'resume.autoapprove': 'Автоодобрение дубля',
  'resume.phone': 'Добавлен телефон',
  'city.created': 'Город добавлен',
  'city.updated': 'Изменены настройки',
  'city.delete': 'Город удалён',
  'account.create': 'Аккаунт создан',
};

const aliases: Record<string, string> = {
  'resume.approve': 'resume.approved',
  'resume.reject': 'resume.trashed',
  'resume.import': 'resume.imported',
  'resume.purge': 'resume.pending_deleted',
  'city.create': 'city.created',
  'city.update': 'city.updated',
};

const OBJECT_LABELS: Record<string, string> = {
  settings: 'Настройки приложения',
  resume: 'Резюме',
  city: 'Город',
  account: 'Аккаунт',
  resume_collection: 'Набор резюме',
};

export const canonicalEvent = (event: string) => aliases[event] ?? event;

export const eventLabel = (event: string) =>
  AUDIT_EVENT_LABELS[canonicalEvent(event)] ?? event;

export interface ActivitySelection {
  username?: string;
  event?: string;
  system?: boolean;
  from?: string;
  to?: string;
  page?: number;
}

export function activityLocation(search: string): ActivitySelection {
  const params = new URLSearchParams(search);
  const page = Number(params.get('page'));

  return {
    username: params.get('username') || undefined,
    event: params.get('event') || undefined,
    system: params.get('actor') === 'system' || undefined,
    from: params.has('from') ? params.get('from')! : undefined,
    to: params.has('to') ? params.get('to')! : undefined,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

export function activityUrl(selection: ActivitySelection): string {
  const params = new URLSearchParams();

  for (const key of ['username', 'event', 'from', 'to'] as const) {
    if (selection[key] !== undefined) {
      params.set(key, selection[key]!);
    }
  }

  if (selection.system) {
    params.set('actor', 'system');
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
