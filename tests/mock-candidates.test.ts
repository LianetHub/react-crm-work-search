import { describe, it, expect } from 'vitest';
import { seed, DEMO_CANDIDATE_COUNT } from '../src/shared/mocks/seed';
import { createMockServices } from '../src/shared/mocks/services';

describe('large candidate demo', () => {
  it('uses distinct fictional names and does not collide with moderation records', () => {
    const { candidates, queue } = seed();
    expect(candidates).toHaveLength(240);
    expect(new Set(candidates.map((c) => c.fullName)).size).toBe(
      candidates.length,
    );
    for (const candidate of candidates) {
      expect(candidate.fullName).toMatch(/^[А-ЯЁ][а-яё]+ [А-ЯЁ][а-яё]+$/);
      expect(candidate.fullName).not.toMatch(/демо|demo/i);
    }
    const ids = [...candidates, ...queue].map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it('returns all candidates across bounded pages without duplicates', async () => {
    const { services } = createMockServices();
    await services.auth.login('client', 'demo');
    const ids: number[] = [];
    for (let page = 1; page <= 3; page++) {
      const result = await services.candidates.list({ page, pageSize: 100 });
      expect(result.kind).toBe('ok');
      if (result.kind !== 'ok') throw Error('Missing demo page');
      expect(result.data.count).toBe(DEMO_CANDIDATE_COUNT);
      expect(result.data.totalPages).toBe(3);
      expect(result.data.items).toHaveLength(page === 3 ? 40 : 100);
      ids.push(...result.data.items.map((c) => c.id));
    }
    expect(new Set(ids).size).toBe(DEMO_CANDIDATE_COUNT);
  });
});
