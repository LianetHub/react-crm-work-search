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
    options?: { concurrency: number; onProgress?: (items: U[]) => void },
): Task<U[]> {
    const seen = new Set<number>();
    const items: U[] = [];
    let count = 0;
    const incomplete = {
        kind: 'error',
        code: 'contract',
        message:
            'Список изменился или загружен не полностью. Обновите страницу.',
    } as const;
    const concurrency = Math.max(1, options?.concurrency ?? 1);
    let current = 1;
    let last = 1;
    while (current <= last) {
        const size = Math.min(concurrency, last - current + 1);
        const batch = await Promise.all(
            Array.from({ length: size }, (_, offset) => load(current + offset)),
        );
        const before = items.length;
        for (const result of batch) {
            if (result.kind !== 'ok') {
                return result;
            }
            const group = result.data;
            if (current === 1) {
                count = group.count;
                last = Math.max(1, group.total_pages);
            }
            if (
                group.current_page !== current ||
                count !== group.count ||
                Math.max(1, group.total_pages) !== last
            ) {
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
            if (
                current < last &&
                (!group.results.length || seen.size >= count)
            ) {
                return incomplete;
            }
            current++;
        }
        // A preview never substitutes for the validated final result.
        if (current <= last && items.length > before) {
            options?.onProgress?.(items.slice());
        }
    }
    return seen.size === count ? ok(items) : incomplete;
}
