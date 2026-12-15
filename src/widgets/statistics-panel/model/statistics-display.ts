import { sourceLabel as baseSourceLabel } from '@/features/queue';
import type {
    Source,
    SourceStatistics,
    StatisticsMetrics,
} from '@/shared/api/contracts';

export const labels = [
    'Одобрено вручную',
    'Повторные резюме',
    'Без одобрения',
    'Всего одобрено',
];

export const columns = [
    'Вручную',
    'Автоматически',
    'Без одобрения',
    'Всего одобрено',
    'Новые',
    'Дубли',
];

export const keys = [
    'manual',
    'automatic',
    'pending',
    'total',
    'newCount',
    'duplicateCount',
] as const;

export const sourceLabel = (source: Source | 'all') =>
    source === 'all' ? 'Общий итог' : baseSourceLabel(source);

export const bumps = (n: number) => {
    if (n % 10 === 1 && n % 100 !== 11) {
        return 'повтор';
    }
    if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) {
        return 'повтора';
    }

    return 'повторов';
};

export function cityBreakdown(source: SourceStatistics) {
    const rows: { key: string; label: string; metrics: StatisticsMetrics }[] =
        source.cities.map((city) => ({
            key: String(city.id),
            label: city.name,
            metrics: city,
        }));
    const difference: StatisticsMetrics = {
        manual: 0,
        automatic: 0,
        pending: 0,
        total: 0,
        newCount: 0,
        duplicateCount: 0,
    };
    for (const key of keys) {
        difference[key] =
            source[key] -
            source.cities.reduce((sum, city) => sum + city[key], 0);
    }
    const conflict = keys.some((key) => difference[key] < 0);
    if (!conflict && keys.some((key) => difference[key] > 0)) {
        rows.push({
            key: 'difference',
            label: 'Вне разбивки по городам',
            metrics: difference,
        });
    }
    rows.push({ key: 'total', label: 'Итого по источнику', metrics: source });
    const covered = source.total - difference.total;
    const coverage =
        difference.total > 0
            ? `По активным городам показано ${covered} из ${source.total} одобренных резюме. Без привязки к активному городу — ${difference.total}.`
            : undefined;
    return { rows, conflict, coverage };
}
