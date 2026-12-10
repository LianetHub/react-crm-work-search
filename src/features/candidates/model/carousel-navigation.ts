import type {
    Candidate,
    CandidateQuery,
    Page,
    Result,
    Services,
} from '@/shared/api/contracts';

/** Resolve surviving neighbours using the supplied page loader, which may reuse fresh cache. */
export async function carouselNeighbour(
    list: Services['candidates']['list'],
    query: CandidateQuery,
    snapshot: Page<Candidate>,
    selected: number,
    direction: 1 | -1,
): Promise<Result<{ candidate?: Candidate; page: Page<Candidate> }>> {
    const fresh = await list(query);
    if (fresh.kind !== 'ok') {
        return fresh;
    }
    let page = fresh.data;
    const current = page.items.findIndex((item) => item.id === selected);
    const old = snapshot.items.findIndex((item) => item.id === selected);
    // Follow surviving neighbours, not a stale array offset: earlier removals
    // can shift the successor into a different slot on this same page.
    function getIndex() {
        if (current >= 0) {
            return current + direction;
        }
        if (direction === 1) {
            return 0;
        }

        return -1;
    }

    let index = getIndex();
    if (current < 0 && old >= 0) {
        const positions = new Map(
            page.items.map((item, index) => [item.id, index]),
        );
        const before = snapshot.items
            .slice(0, old)
            .reverse()
            .map((item) => positions.get(item.id))
            .find((index) => index !== undefined);
        const after = snapshot.items
            .slice(old + 1)
            .map((item) => positions.get(item.id))
            .find((index) => index !== undefined);
        index =
            direction === 1
                ? (after ?? (before === undefined ? 0 : before + 1))
                : (before ?? (after === undefined ? -1 : after - 1));
    }
    if (index >= page.items.length && page.page < page.totalPages) {
        const next = await list({ ...query, page: page.page + 1 });
        if (next.kind !== 'ok') {
            return next;
        }
        page = next.data;
        index = 0;
    } else if (index < 0 && page.page > 1) {
        const previous = await list({
            ...query,
            page: Math.min(page.page - 1, page.totalPages || 1),
        });
        if (previous.kind !== 'ok') {
            return previous;
        }
        page = previous.data;
        index = page.items.length - 1;
    }

    return { kind: 'ok', data: { candidate: page.items[index], page } };
}
