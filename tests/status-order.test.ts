import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import {
    ok,
    type Candidate,
    type CandidateQuery,
} from '../src/shared/api/contracts';
import {
    orderedCandidatePage,
    recordStatusChange,
} from '../src/features/candidates/model/status-order';
import { candidateExample } from './support/contract-examples';

beforeEach(() => {
    const storage = new Map<string, string>();
    vi.stubGlobal('localStorage', {
        getItem: (key: string) => storage.get(key) ?? null,
        setItem: (key: string, value: string) => storage.set(key, value),
    });
    vi.spyOn(Date, 'now').mockReturnValue(10000);
});
afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
});

function resume(id: number): Candidate {
    return {
        ...candidateExample,
        id,
        visibleAt: new Date(id * 1000).toISOString(),
        searchCityId: 1,
        personal: {
            status: 'blacklist',
            comment: null,
            callAt: null,
            callReminderRead: false,
        },
    };
}

function service(rows: Candidate[]) {
    return {
        list: async ({ page, pageSize, cityIds }: CandidateQuery) => {
            const filtered = rows.filter(
                (row) =>
                    !cityIds || cityIds.some((id) => id === row.searchCityId),
            );
            return ok({
                items: filtered.slice((page - 1) * pageSize, page * pageSize),
                count: filtered.length,
                page,
                pageSize,
                totalPages: Math.ceil(filtered.length / pageSize),
            });
        },
        detail: async (id: number) => ok(rows.find((row) => row.id === id)!),
    };
}

const query: CandidateQuery = {
    page: 1,
    pageSize: 2,
    statuses: ['blacklist'],
    ordering: 'newest',
};

test('status order crosses pages without repeating or losing a candidate and is scoped to the current account', async () => {
    const api = service([5, 4, 3, 2, 1].map(resume));
    recordStatusChange('one', 1, 'blacklist');
    const ids: number[] = [];
    for (const page of [1, 2, 3]) {
        const result = await orderedCandidatePage(
            'one',
            { ...query, page },
            api,
        );
        expect(result).toMatchObject({
            kind: 'ok',
            data: { count: 5, totalPages: 3, page },
        });
        if (result.kind === 'ok')
            ids.push(...result.data.items.map((row) => row.id));
    }
    expect(ids).toEqual([1, 5, 4, 3, 2]);
    expect(await orderedCandidatePage('two', query, api)).toMatchObject({
        data: { items: [{ id: 5 }, { id: 4 }] },
    });
});

test('status order respects city, current status, later arrivals and server-only oldest ordering', async () => {
    const rows = [11, 4, 3, 2, 1].map(resume);
    rows[3].searchCityId = 2;
    const api = service(rows);
    recordStatusChange('one', 1, 'blacklist');
    recordStatusChange('one', 2, 'blacklist');
    expect(
        await orderedCandidatePage('one', { ...query, cityIds: [1] }, api),
    ).toMatchObject({ data: { items: [{ id: 11 }, { id: 1 }] } });
    rows[3].personal!.status = 'new';
    expect(await orderedCandidatePage('one', query, api)).toMatchObject({
        data: { items: [{ id: 11 }, { id: 1 }] },
    });
    const oldest: CandidateQuery = { ...query, ordering: 'oldest' };
    expect(await orderedCandidatePage('one', oldest, api)).toEqual(
        await api.list(oldest),
    );
});
