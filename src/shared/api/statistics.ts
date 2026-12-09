import {
    ok,
    type Result,
    type Statistics,
    type StatisticsQuery,
    type Services,
} from './contracts';

export interface StatisticsSnapshot {
    totals: Statistics;
    rows: Statistics[];
}
const counters = ['manual', 'automatic', 'pending', 'total'] as const;
export const emptyStatistics = (q: StatisticsQuery): Statistics => ({
    ...q,
    manual: 0,
    automatic: 0,
    pending: 0,
    total: 0,
});
export async function loadStatistics(
    read: Services['statistics']['read'],
    query: StatisticsQuery,
): Promise<Result<StatisticsSnapshot>> {
    const sources =
        query.source === 'all'
            ? (['all', 'work', 'robotaua'] as const)
            : [query.source];
    const start = Date.parse(query.startAt);
    const end = Date.parse(query.endAt);
    if (!Number.isFinite(start) || !Number.isFinite(end) || start > end) {
        return {
            kind: 'error',
            code: 'validation',
            message: 'Нужен корректный явный интервал.',
        };
    }
    let results: Result<Statistics>[];
    try {
        results = await Promise.all(
            sources.map((source) =>
                start === end
                    ? Promise.resolve(ok(emptyStatistics({ ...query, source })))
                    : read({ ...query, source }),
            ),
        );
    } catch {
        return {
            kind: 'error',
            code: 'network',
            message: 'Не удалось загрузить статистику полностью.',
        };
    }
    const values: Statistics[] = [];
    for (const [i, result] of results.entries()) {
        if (result.kind !== 'ok') {
            return result;
        }
        const value = result.data;
        if (
            value.source !== sources[i] ||
            Date.parse(value.startAt) !== start ||
            Date.parse(value.endAt) !== end ||
            counters.some(
                (k) => !Number.isSafeInteger(value[k]) || value[k] < 0,
            ) ||
            value.total !== value.manual + value.automatic
        ) {
            return {
                kind: 'error',
                code: 'contract',
                message:
                    'Статистика содержит несогласованные показатели. Повторите загрузку.',
            };
        }
        values.push(value);
    }
    const totals = values[0];
    const rows = query.source === 'all' ? values.slice(1) : values;
    if (
        query.source === 'all' &&
        counters.some(
            (k) => totals[k] !== rows.reduce((sum, row) => sum + row[k], 0),
        )
    ) {
        return {
            kind: 'error',
            code: 'contract',
            message: 'Итоги источников не совпали. Повторите загрузку.',
        };
    }

    return ok({ totals, rows });
}
