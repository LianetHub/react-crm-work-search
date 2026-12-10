import { describe, it, expect, vi } from 'vitest';
import { carouselNeighbour } from '@/features/candidates';
import { candidateExample } from './support/contract-examples';
import { ok, type Candidate, type Page } from '../src/shared/api/contracts';
const candidates = Array.from({ length: 10 }, (_, index) => ({
    ...candidateExample,
    id: index + 1,
}));
const page = (ids: number[], count = ids.length): Page<Candidate> => ({
    items: ids.map((id) => candidates[id - 1]!),
    page: 1,
    pageSize: 5,
    count,
    totalPages: Math.ceil(count / 5),
});
describe('carousel navigation within a changing selection', () => {
    it('uses the next surviving anchor when both current and an earlier record disappear', async () => {
        const list = vi.fn().mockResolvedValue(ok(page([2, 4, 5, 6, 7], 22)));
        const result = await carouselNeighbour(
            list,
            { page: 1, pageSize: 5 },
            page([1, 2, 3, 4, 5], 24),
            3,
            1,
        );
        expect(result.kind === 'ok' && result.data.candidate?.id).toBe(4);
        expect(list).toHaveBeenCalledTimes(1);
    });
    it('does not skip the incoming page item after the last visible record leaves', async () => {
        const list = vi.fn().mockResolvedValue(ok(page([2, 3, 4, 6, 7], 22)));
        const result = await carouselNeighbour(
            list,
            { page: 1, pageSize: 5 },
            page([1, 2, 3, 4, 5], 24),
            5,
            1,
        );
        expect(result.kind === 'ok' && result.data.candidate?.id).toBe(6);
    });
    it('propagates a neighbouring page failure without substituting a candidate', async () => {
        const error = {
            kind: 'error' as const,
            code: 'network' as const,
            message: 'offline',
        };
        const list = vi
            .fn()
            .mockResolvedValueOnce(ok(page([1, 2, 3, 4, 5], 24)))
            .mockResolvedValueOnce(error);
        expect(
            await carouselNeighbour(
                list,
                { page: 1, pageSize: 5 },
                page([1, 2, 3, 4, 5], 24),
                5,
                1,
            ),
        ).toEqual(error);
        expect(list).toHaveBeenLastCalledWith({ page: 2, pageSize: 5 });
    });
});
