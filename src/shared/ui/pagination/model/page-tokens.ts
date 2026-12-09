const ELLIPSIS_PAGE_LIMIT = 7;

export type PageToken =
    | { kind: 'page'; page: number }
    | { kind: 'gap'; id: string };

export function pageTokens(page: number, pageCount: number): PageToken[] {
    if (pageCount <= 0) {
        return [];
    }

    if (pageCount <= ELLIPSIS_PAGE_LIMIT) {
        return Array.from({ length: pageCount }, (_, index) => ({
            kind: 'page' as const,
            page: index + 1,
        }));
    }

    const included = new Set<number>([1, pageCount]);
    if (page >= 1 && page <= pageCount) {
        included.add(page);
        if (page - 1 >= 1) {
            included.add(page - 1);
        }
        if (page + 1 <= pageCount) {
            included.add(page + 1);
        }
    }

    const sorted = [...included].sort((left, right) => left - right);
    const tokens: PageToken[] = [];
    let previous: number | undefined;
    for (const current of sorted) {
        if (previous !== undefined && current - previous > 1) {
            tokens.push({ kind: 'gap', id: `gap-${previous}` });
        }
        tokens.push({ kind: 'page', page: current });
        previous = current;
    }

    return tokens;
}
