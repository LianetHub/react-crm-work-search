import { DEMO_CANDIDATE_COUNT } from '../src/shared/mocks/seed';
import { describe, expect, it, vi } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import { createServices } from '../src/shared/api/create';

const query = { page: 1, pageSize: 50 };
describe('isolated deterministic service adapter', () => {
  it('resets data, identity and clock without HTTP or real-token storage', async () => {
    const fetch = vi.fn();
    vi.stubGlobal('fetch', fetch);
    const mock = createMockServices();
    await mock.services.auth.login('client', 'demo');
    const before = await mock.services.candidates.list(query);
    await mock.services.candidates.setNote(1, 'Only in this demo');
    mock.reset();
    expect(await mock.services.auth.restore()).toEqual({
      kind: 'ok',
      data: null,
    });
    await mock.services.auth.login('client', 'demo');
    expect(await mock.services.candidates.list(query)).toEqual(before);
    expect(await mock.services.candidates.note(1)).toEqual({
      kind: 'ok',
      data: '',
    });
    expect(mock.now()).toBe('2026-12-04T09:00:00.000Z');
    expect(fetch).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it('keeps private notes isolated and enforces admin access', async () => {
    const { services } = createMockServices();
    expect(await services.candidates.note(1)).toMatchObject({
      kind: 'error',
      status: 401,
    });
    await services.auth.login('client', 'demo');
    await services.candidates.setNote(1, 'Private client note');
    expect(await services.cities.create({ name: 'Test' })).toMatchObject({
      kind: 'error',
      status: 403,
    });
    await services.auth.logout();
    await services.auth.login('admin', 'demo');
    expect(await services.candidates.note(1)).toEqual({ kind: 'ok', data: '' });
    await services.candidates.setNote(1, 'Private admin note');
    await services.auth.login('client', 'demo');
    expect(await services.candidates.note(1)).toEqual({
      kind: 'ok',
      data: 'Private client note',
    });
  });
  it('controls pending, conflict, offline and retry without advancing time', async () => {
    const mock = createMockServices();
    await mock.services.auth.login('client', 'demo');
    mock.setScenario('candidates.list', 'loading');
    const settled = vi.fn();
    const pending = mock.services.candidates.list(query).then(settled);
    await Promise.resolve();
    expect(settled).not.toHaveBeenCalled();
    mock.release('candidates.list');
    await pending;
    expect(settled).toHaveBeenCalledWith(
      expect.objectContaining({ kind: 'ok' }),
    );
    mock.setScenario('candidates.setNote', 'conflict');
    expect(
      await mock.services.candidates.setNote(1, 'Not saved'),
    ).toMatchObject({
      kind: 'error',
      status: 409,
    });
    expect(await mock.services.candidates.note(1)).toEqual({
      kind: 'ok',
      data: '',
    });
    mock.setScenario('candidates.list', 'offline');
    expect(await mock.services.candidates.list(query)).toMatchObject({
      kind: 'error',
      code: 'network',
    });
    mock.setScenario('candidates.list', 'empty');
    expect(await mock.services.candidates.list(query)).toMatchObject({
      kind: 'ok',
      data: { items: [], count: 0 },
    });
    mock.setScenario('candidates.list', 'success');
    expect(await mock.services.candidates.list(query)).toMatchObject({
      kind: 'ok',
      data: { count: DEMO_CANDIDATE_COUNT },
    });
  });
  it('does not silently decide open product questions', async () => {
    const { services } = createMockServices();
    await services.auth.login('admin', 'demo');
    expect(
      await services.import.preview('https://www.work.ua/resumes/123/'),
    ).toMatchObject({
      kind: 'error',
      status: 404,
    });
    expect(
      await services.moderation.purge({
        sources: ['work'],
        confirmationToken: '',
      }),
    ).toMatchObject({ kind: 'error', status: 409 });
  });
  it('implements approved Q03/Q04, keeps statuses personal and clears the note', async () => {
    const { services } = createMockServices();
    await services.auth.login('client', 'demo');
    expect(await services.candidates.setStatus(1, 'hired')).toEqual({
      kind: 'ok',
      data: 'hired',
    });
    expect(await services.candidates.status(1)).toEqual({
      kind: 'ok',
      data: 'hired',
    });
    await services.candidates.setNote(1, 'A draft');
    expect(await services.candidates.setNote(1, '')).toEqual({
      kind: 'ok',
      data: '',
    });
    expect(await services.candidates.note(1)).toEqual({ kind: 'ok', data: '' });
    await services.auth.login('admin', 'demo');
    expect(await services.candidates.status(1)).toEqual({
      kind: 'ok',
      data: 'new',
    });
    await services.auth.login('client', 'demo');
    expect(await services.candidates.setStatus(1, null)).toEqual({
      kind: 'ok',
      data: 'new',
    });
  });
  it('selects one adapter: mock never calls transport; api never falls back', async () => {
    const transport = vi.fn(async () =>
      Response.json({ detail: 'Not found' }, { status: 404 }),
    );
    const demo = createServices('mock', transport);
    await demo.services.auth.login('client', 'demo');
    await demo.services.candidates.list(query);
    expect(transport).not.toHaveBeenCalled();
    const api = createServices('api', transport);
    expect(api.mock).toBeNull();
    expect(await api.services.candidates.list(query)).toMatchObject({
      kind: 'error',
      status: 404,
    });
    expect(transport).toHaveBeenCalledTimes(1);
    expect(() => createServices(undefined, transport)).toThrow(
      'VITE_DATA_MODE',
    );
  });
});
