import { sourceLabel as baseSourceLabel } from '@/features/queue';
import type { Source } from '@/shared/api/contracts';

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
