import type { Source, Result } from '@/shared/api/contracts';
import type {
    ParserInstance,
    ParserCategory,
    ParserType,
    ErrorGroup,
    ErrorBreakdown,
} from '@/shared/api/parsers';

export const sections = [
    { value: 'resumes', label: 'Резюме' },
    { value: 'report', label: 'Статистика парсеров' },
    { value: 'instances', label: 'Экземпляры парсеров' },
    { value: 'accounts', label: 'Аккаунты Robota.ua' },
] as const;
export type Section = (typeof sections)[number]['value'];

export const sources: Record<Source, string> = {
    work: 'Work.ua',
    robotaua: 'Robota.ua',
};
export const parserTypes: Record<ParserType, string> = {
    city: 'Города',
    resume: 'Резюме',
};
export const categories: Record<ParserCategory, string> = {
    timeout: 'Истекло время ожидания',
    http_error: 'Ошибка HTTP',
    page_load_failed: 'Ошибка загрузки страницы',
    network_error: 'Ошибка сети',
    graphql_error: 'Ошибка GraphQL',
    account_auth_error: 'Ошибка авторизации',
    invalid_login_response: 'Неверный ответ при входе',
};

export const statuses = {
    starting: { label: 'Ожидает первый сигнал', tone: 'accent' },
    running: { label: 'Работает', tone: 'success' },
    unresponsive: { label: 'Нет сигнала более 2 минут', tone: 'danger' },
    stopped: { label: 'Остановлен', tone: 'muted' },
    unknown: { label: 'Проверка недоступна', tone: 'warning' },
} as const;

export function options(labels: Record<string, string>) {
    return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

export function instanceTitle(item: ParserInstance) {
    return (
        sources[item.source] +
        ' · ' +
        parserTypes[item.parserType] +
        ' №' +
        item.id
    );
}
export function time(value: string | null) {
    if (!value) {
        return '—';
    }
    const timestamp = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
        ? value
        : value + 'Z';
    return (
        new Date(timestamp).toLocaleString('ru-RU', { timeZone: 'UTC' }) +
        ' UTC'
    );
}

export function breakdown(
    group: Pick<ErrorGroup, 'byParserType' | 'byCategory'>,
) {
    function entries(
        counts: Record<string, number> = {},
        labels: Record<string, string>,
    ) {
        return Object.entries(counts).map(
            ([key, n]) => (labels[key] ?? key) + ' — ' + n,
        );
    }
    return [
        ...entries(group.byParserType, {
            city: 'Парсер городов',
            resume: 'Парсер резюме',
        }),
        ...entries(group.byCategory, categories),
    ].join(' · ');
}

export function groupName(item: ErrorBreakdown, kind: 'city' | 'account') {
    const fallback =
        kind === 'city' ? 'Город не определён' : 'Аккаунт не определён';
    if (item.name) {
        return item.name;
    }
    if (item.id === null) {
        return fallback;
    }
    return (kind === 'city' ? 'Город №' : 'Аккаунт №') + item.id;
}

export function failure(result: Exclude<Result<unknown>, { kind: 'ok' }>) {
    if (result.kind === 'unavailable') {
        return result.reason;
    }
    const reasons: Record<number, string> = {
        401: 'Нужно войти повторно',
        403: 'Недостаточно прав для работы с парсерами',
        404: 'Запись, страница или метод API не найдены',
        409: 'PID принадлежит другому процессу. Остановка отменена',
        503: 'Сервис парсеров временно недоступен',
    };
    const reason = result.status && reasons[result.status];
    const message =
        reason && result.details === undefined ? reason : result.message;
    const id = result.requestId ? ' · X-Request-ID ' + result.requestId : '';
    return (result.status ? result.status + ' · ' : '') + message + id;
}
