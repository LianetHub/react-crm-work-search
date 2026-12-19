import { useState } from 'react';
import { runtime } from '@/app/runtime';
import type { ErrorFilters, ProcessingFilters } from '@/shared/api/parsers';
import { useParserQuery } from './use-parser-query';
import { categories, parserTypes, sources, options } from './parser-display';
export type { ErrorBreakdown } from '@/shared/api/parsers';

const initial = {
    source: 'all',
    city: '',
    start: '',
    end: '',
    type: '',
    category: '',
    account: '',
    login: '',
};
type Filters = typeof initial;

function timestamp(text: string) {
    if (!text) {
        return undefined;
    }
    const ms = Date.parse(text + 'Z');
    return Number.isFinite(ms) ? new Date(ms).toISOString() : undefined;
}

function isKey<T extends object>(
    labels: T,
    key: string,
): key is keyof T & string {
    return Object.hasOwn(labels, key);
}

function reportFilters(draft: Filters) {
    const shared: ProcessingFilters = {
        source: isKey(sources, draft.source) ? draft.source : undefined,
        cityId: draft.city ? Number(draft.city) : undefined,
        startAt: timestamp(draft.start),
        endAt: timestamp(draft.end),
    };
    const errors: ErrorFilters = {
        ...shared,
        parserType: isKey(parserTypes, draft.type) ? draft.type : undefined,
        category: isKey(categories, draft.category)
            ? draft.category
            : undefined,
        accountId: draft.account ? Number(draft.account) : undefined,
        accountUsername: draft.login.trim() || undefined,
    };
    return { shared, errors };
}

export function useParserReport() {
    const service = runtime.services.parsers;
    const [draft, setDraft] = useState(initial);
    const [applied, setApplied] = useState(initial);
    const [periodError, setPeriodError] = useState('');
    const { shared, errors } = reportFilters(applied);
    const processing = useParserQuery(
        ['processing', shared],
        () => service.processing(shared),
        true,
    );
    const summary = useParserQuery(
        ['errors', errors],
        () => service.errors(errors),
        true,
    );
    const cities = useParserQuery(['cities'], () =>
        runtime.services.cities.list(),
    );
    const accounts = useParserQuery(
        ['accounts', 'options'],
        service.accountOptions,
    );
    const busy = processing.updating || summary.updating;

    function change(key: keyof Filters) {
        return (value: string) => {
            setPeriodError('');
            setDraft((previous) => {
                const next = { ...previous, [key]: value };
                if (key === 'source' && value === 'work') {
                    next.account = '';
                    next.login = '';
                }
                if (key === 'account') {
                    next.login = '';
                }
                if (key === 'login') {
                    next.account = '';
                }
                return next;
            });
        };
    }

    function apply(next: Filters) {
        const { startAt, endAt } = reportFilters(next).shared;
        if (
            (next.start || next.end) &&
            (!startAt || !endAt || startAt >= endAt)
        ) {
            setPeriodError('Укажите обе даты. Конец должен быть позже начала.');
            return;
        }
        setPeriodError('');
        if (JSON.stringify(next) === JSON.stringify(applied)) {
            processing.retry();
            summary.retry();
        } else {
            setApplied(next);
        }
    }
    function reset() {
        setDraft(initial);
        apply(initial);
    }
    return {
        draft,
        change,
        apply: () => apply(draft),
        reset,
        periodError,
        busy,
        processing,
        summary,
        cities,
        accounts,
        sourceOptions: [
            { value: 'all', label: 'Все источники' },
            ...options(sources),
        ],
        cityOptions: [
            { value: '', label: 'Все города' },
            ...(cities.data ?? []).map((city) => ({
                value: String(city.id),
                label: city.name,
            })),
        ],
        typeOptions: [
            { value: '', label: 'Все типы' },
            ...options(parserTypes),
        ],
        categoryOptions: [
            { value: '', label: 'Все категории' },
            ...options(categories),
        ],
        accountOptions: [
            { value: '', label: 'Все аккаунты' },
            ...(accounts.data ?? []).map((row) => ({
                value: String(row.id),
                label: row.username,
            })),
        ],
        average:
            processing.data?.averageSeconds == null
                ? 'Нет данных'
                : processing.data.averageSeconds.toLocaleString('ru-RU', {
                      maximumFractionDigits: 6,
                  }) + ' с',
        period: applied.start
            ? applied.start.replace('T', ' ') +
              ' — ' +
              applied.end.replace('T', ' ') +
              ' UTC'
            : 'Последний час',
    };
}

export type ParserReportModel = ReturnType<typeof useParserReport>;
