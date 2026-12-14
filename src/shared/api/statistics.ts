import {
    ok,
    type Result,
    type SourceStatistics,
    type Statistics,
    type StatisticsMetrics,
    type StatisticsQuery,
    type Services,
} from './contracts';

export interface StatisticsSnapshot {
    totals: Statistics;
    rows: SourceStatistics[];
}

const counters = [
    'manual',
    'automatic',
    'pending',
    'total',
    'newCount',
    'duplicateCount',
] as const;
function validMetrics(row: StatisticsMetrics) {
    return (
        counters.every(
            (key) => Number.isSafeInteger(row[key]) && row[key] >= 0,
        ) && row.total === row.manual + row.automatic
    );
}

export async function loadStatistics(
    read: Services['statistics']['read'],
    query: StatisticsQuery,
): Promise<Result<StatisticsSnapshot>> {
    const start = Date.parse(query.startAt);
    const end = Date.parse(query.endAt);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
        return {
            kind: 'error',
            code: 'validation',
            message: 'Нужен корректный явный интервал.',
        };
    }
    const sources =
        query.source === 'all'
            ? (['work', 'robotaua'] as const)
            : [query.source];
    if (start === end) {
        const zero = {
            manual: 0,
            automatic: 0,
            pending: 0,
            total: 0,
            newCount: 0,
            duplicateCount: 0,
        };
        const rows = sources.map((source) => ({ ...zero, source, cities: [] }));
        return ok({ totals: { ...query, ...zero, sources: rows }, rows });
    }
    let result: Result<Statistics>;
    try {
        result = await read(query);
    } catch {
        return {
            kind: 'error',
            code: 'network',
            message: 'Не удалось загрузить статистику полностью.',
        };
    }
    if (result.kind !== 'ok') {
        return result;
    }
    const totals = result.data;
    const rows = totals.sources;
    if (
        totals.source !== query.source ||
        Date.parse(totals.startAt) !== start ||
        Date.parse(totals.endAt) !== end ||
        !validMetrics(totals) ||
        rows.length !== sources.length ||
        sources.some((source) => !rows.some((row) => row.source === source)) ||
        rows.some(
            (row) => !validMetrics(row) || !row.cities.every(validMetrics),
        ) ||
        counters.some(
            (key) =>
                totals[key] !== rows.reduce((sum, row) => sum + row[key], 0),
        )
    ) {
        return {
            kind: 'error',
            code: 'contract',
            message:
                'Статистика содержит несогласованные показатели. Повторите загрузку.',
        };
    }
    // City rows omit disabled regions and legacy records without a search city.
    return ok({ totals, rows });
}
