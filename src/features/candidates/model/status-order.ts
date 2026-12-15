import {
    ok,
    type Candidate,
    type CandidateQuery,
    type Page,
    type Services,
    type Status,
    type Task,
} from '@/shared/api/contracts';
import { RESUME_STATUS_CODES } from '@/shared/api/types';

interface StatusChange {
    id: number;
    status: Status;
    at: number;
}

const storageKey = (owner: string) => 'crm-status-order:' + owner;

function readChanges(owner: string): StatusChange[] {
    try {
        const value = JSON.parse(
            localStorage.getItem(storageKey(owner)) ?? '[]',
        );
        if (Array.isArray(value)) {
            return value.filter(
                (row) =>
                    Number.isSafeInteger(row?.id) &&
                    row.id > 0 &&
                    Number.isFinite(row.at) &&
                    RESUME_STATUS_CODES.includes(row.status),
            );
        }
    } catch {
        // Browsers can deny storage. Server ordering still works.
    }
    return [];
}

export function recordStatusChange(owner: string, id: number, status: Status) {
    const others = readChanges(owner).filter((row) => row.id !== id);
    try {
        localStorage.setItem(
            storageKey(owner),
            JSON.stringify([{ id, status, at: Date.now() }, ...others]),
        );
    } catch {
        // The server already saved the status. Never retry a successful PATCH.
    }
}

function matchesFilters(candidate: Candidate, query: CandidateQuery) {
    if (
        query.sources?.length &&
        (candidate.source === 'manual' ||
            !query.sources.includes(candidate.source))
    ) {
        return false;
    }
    if (
        query.cityIds?.length &&
        (candidate.searchCityId === null ||
            !query.cityIds.includes(candidate.searchCityId))
    ) {
        return false;
    }
    if (query.gender && query.gender !== candidate.gender) {
        return false;
    }
    if (
        query.ageFrom !== undefined &&
        (candidate.age === null || candidate.age < query.ageFrom)
    ) {
        return false;
    }
    return (
        query.ageTo === undefined ||
        (candidate.age !== null && candidate.age <= query.ageTo)
    );
}

const published = (row: Candidate) =>
    Date.parse(row.visibleAt ?? row.createdAt);

// Moving records forward only requires the original prefix through this page
// plus earlier submissions whose status changed locally. Never prepend a row
// to one page in isolation: that would drop its last entry and repeat the move.
export async function orderedCandidatePage(
    owner: string | undefined,
    query: CandidateQuery,
    api: Pick<Services['candidates'], 'list' | 'detail'>,
): Task<Page<Candidate>> {
    const changes = owner
        ? readChanges(owner).filter(
              (row) =>
                  !query.statuses?.length ||
                  query.statuses.includes(row.status),
          )
        : [];
    if (
        !changes.length ||
        query.ordering !== 'newest' ||
        query.startAt ||
        query.endAt ||
        query.hasNote !== undefined ||
        query.q
    ) {
        return api.list(query);
    }
    const end = query.page * query.pageSize;
    const rows = new Map<number, Candidate>();
    const first = await api.list({
        ...query,
        page: 1,
        pageSize: Math.min(Math.max(end, changes.length), 100),
    });
    if (first.kind !== 'ok') {
        return first;
    }
    const { count, pageSize, totalPages } = first.data;
    let page = first.data;
    for (;;) {
        for (const candidate of page.items) {
            rows.set(candidate.id, candidate);
        }
        if (page.page >= totalPages) {
            break;
        }
        if (rows.size >= end) {
            // A filtered list can omit many locally changed candidates. Reading
            // the remaining pages can be cheaper than requesting each card.
            const cutoff = published(page.items.at(-1)!);
            const missing = changes.filter(
                (change) => change.at >= cutoff && !rows.has(change.id),
            );
            if (Math.min(missing.length, end) <= totalPages - page.page) {
                break;
            }
        }
        const next = await api.list({
            ...query,
            page: page.page + 1,
            pageSize,
        });
        if (next.kind !== 'ok') {
            return next;
        }
        if (
            next.data.page !== page.page + 1 ||
            next.data.count !== count ||
            !next.data.items.length
        ) {
            return {
                kind: 'error',
                code: 'contract',
                message: 'Список изменился. Обновите страницу.',
            };
        }
        page = next.data;
    }

    const times = new Map<number, number>();
    const oldest = page.items.at(-1);
    const incomplete = rows.size < count && page.page < totalPages;
    for (const change of changes) {
        if (times.size >= end || (oldest && change.at < published(oldest))) {
            break;
        }
        let row = rows.get(change.id);
        if (!row && incomplete) {
            const result = await api.detail(change.id);
            if (result.kind !== 'ok') {
                if (
                    result.kind === 'error' &&
                    (result.status === 403 || result.status === 404)
                ) {
                    continue;
                }
                return result;
            }
            if (
                result.data.id !== change.id ||
                !matchesFilters(result.data, query)
            ) {
                continue;
            }
            row = result.data;
        }
        if (row && row.personal?.status === change.status) {
            rows.set(row.id, row);
            times.set(row.id, change.at);
        }
    }
    const time = (row: Candidate) =>
        Math.max(times.get(row.id) ?? 0, published(row));
    const items = [...rows.values()]
        .sort((a, b) => time(b) - time(a))
        .slice(end - query.pageSize, Math.min(end, count));
    return ok({
        items,
        count,
        page: query.page,
        pageSize: query.pageSize,
        itemsOnPage: items.length,
        totalPages: Math.ceil(count / query.pageSize),
    });
}
