import {
    ok,
    type Candidate,
    type Page,
    type PageQuery,
    type Task,
} from '../contracts';
import type { PaginatedResumeReadList } from '../generated/dto';
import { candidate } from '../mappers';

interface QueueWindow extends PageQuery {
    cityId: number;
    site: 'work_ua' | 'robota_ua';
    pendingCount?: number;
}

// Server pages mix both sites. Keep only the requested window of candidates
// and IDs needed to detect page shifts during concurrent moderation.
export async function readQueuePage(
    query: QueueWindow,
    load: (page: number) => Task<PaginatedResumeReadList>,
    signal?: AbortSignal,
): Task<Page<Candidate>> {
    const { page, pageSize, site, cityId } = query;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    for (let attempt = 0; attempt < 2; attempt++) {
        const ids = new Set<number>();
        const items: Candidate[] = [];
        let total: number | undefined;
        let matched = 0;
        for (let current = 1; ; current++) {
            signal?.throwIfAborted();
            const result = await load(current);
            if (result.kind !== 'ok') {
                // A concurrent decision can remove the final page.
                if (
                    result.kind === 'error' &&
                    result.status === 404 &&
                    current > 1
                ) {
                    break;
                }
                return result;
            }
            const batch = result.data;
            total ??= batch.count;
            if (
                batch.current_page !== current ||
                batch.count !== total ||
                batch.items_on_page !== batch.results.length ||
                batch.page_size < 1 ||
                (total > 0 &&
                    batch.total_pages !== Math.ceil(total / batch.page_size)) ||
                ids.size !== (current - 1) * batch.page_size ||
                batch.results.length !==
                    Math.min(total - ids.size, batch.page_size)
            ) {
                break;
            }
            const before = ids.size;
            for (const row of batch.results) {
                ids.add(row.id);
                if (
                    row.source !== site ||
                    row.search_city_id !== cityId ||
                    row.accepted_at ||
                    row.is_trash
                ) {
                    continue;
                }
                if (matched >= start && matched < end) {
                    items.push(candidate(row));
                }
                matched++;
            }
            if (ids.size !== before + batch.results.length) {
                break;
            }
            const remaining = total - ids.size;
            const finished =
                current === batch.total_pages ||
                (total === 0 && batch.total_pages === 0);
            if (
                finished !== (remaining === 0) ||
                current > Math.max(1, batch.total_pages)
            ) {
                break;
            }

            // A stale counter may be too small or too large. Once contradicted,
            // use the actual filtered total. A restarted scan ignores the old hint.
            const hint = query.pendingCount;
            let count: number;
            if (finished) {
                count = matched;
            } else if (
                attempt === 0 &&
                hint !== undefined &&
                (matched >= end || (matched > 0 && matched === hint)) &&
                hint >= matched &&
                hint <= matched + remaining
            ) {
                count = hint;
            } else {
                continue;
            }

            return ok({
                items,
                page,
                pageSize,
                count,
                totalPages: Math.ceil(count / pageSize),
                itemsOnPage: items.length,
            });
        }
    }
    return {
        kind: 'error',
        code: 'contract',
        message: 'Очередь изменилась во время загрузки. Обновите список.',
    };
}
