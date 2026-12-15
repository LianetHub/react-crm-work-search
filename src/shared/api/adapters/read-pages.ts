import { ok, type Task } from '../contracts';

interface Group<T> {
    results: T[];
    count: number;
    current_page: number;
    total_pages: number;
}

// Never present a partial, duplicated or shifting city queue as a complete list.
export async function readPages<T extends { id: number }>(
    load: (current: number) => Task<Group<T>>,
): Task<T[]> {
    const items = new Map<number, T>();
    let count: number | undefined;
    const incomplete = {
        kind: 'error',
        code: 'contract',
        message:
            'Список изменился или загружен не полностью. Обновите страницу.',
    } as const;
    for (let current = 1; ; current++) {
        const result = await load(current);
        if (result.kind !== 'ok') {
            return result;
        }
        const group = result.data;
        count ??= group.count;
        if (group.current_page !== current || count !== group.count) {
            return incomplete;
        }
        for (const item of group.results) {
            if (items.has(item.id)) {
                return incomplete;
            }
            items.set(item.id, item);
        }
        if (current >= group.total_pages) {
            return items.size === count ? ok([...items.values()]) : incomplete;
        }
        if (!group.results.length || items.size >= count) {
            return incomplete;
        }
    }
}
