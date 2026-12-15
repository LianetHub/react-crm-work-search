import { ok, type Task } from '../contracts';

interface Group<T> {
    results: T[];
    count: number;
    current_page: number;
    total_pages: number;
}

// Keep IDs for consistency checks, but retain only data needed by the caller.
export async function readPages<T extends { id: number }, U>(
    load: (current: number) => Task<Group<T>>,
    select: (item: T) => U | undefined,
): Task<U[]> {
    const seen = new Set<number>();
    const items: U[] = [];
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
            if (seen.has(item.id)) {
                return incomplete;
            }
            seen.add(item.id);
            const value = select(item);
            if (value !== undefined) {
                items.push(value);
            }
        }
        if (current >= group.total_pages) {
            return seen.size === count ? ok(items) : incomplete;
        }
        if (!group.results.length || seen.size >= count) {
            return incomplete;
        }
    }
}
