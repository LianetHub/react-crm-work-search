import { describe, expect, it } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import { createApiServices } from '../src/shared/api/services';
import type { Result } from '../src/shared/api/contracts';
const value = <T>(r: Result<T>): T => {
  if (r.kind !== 'ok') throw new Error(JSON.stringify(r));
  return r.data;
};
const query = { source: 'all' as const, status: 'pending' as const };
async function setup() {
  const m = createMockServices();
  await m.services.auth.login('admin', 'demo');
  return m;
}
describe('D35/D36 moderation decisions', () => {
  it('reads any ID directly and reports filtered position, next ID and last action', async () => {
    const m = await setup(),
      s = m.services.moderation;
    expect(value(await s.review(101, query))).toMatchObject({
      revision: 0,
      skipped: false,
      position: 1,
      total: 2,
      nextId: 102,
      duplicate: { kind: 'none' },
      lastAction: { actor: 'Система', event: 'resume.arrived' },
    });
    expect(await s.skip(101, 0)).toMatchObject({ kind: 'ok' });
    expect(
      value(await s.review(101, { ...query, status: 'skipped' })),
    ).toMatchObject({
      revision: 1,
      skipped: true,
      position: 1,
      total: 1,
      nextId: null,
      lastAction: { actor: 'Демо администратор', event: 'resume.skip' },
    });
    expect(await s.review(99999, query)).toMatchObject({
      kind: 'error',
      status: 404,
    });
  });
  it('validates full international phone before approval and records one decision', async () => {
    const m = await setup(),
      s = m.services.moderation;
    expect(await s.approve(101, '+380 67 12', 0)).toMatchObject({
      kind: 'error',
      code: 'validation',
    });
    expect(await s.approve(101, '+380 (67) 123-45-67', 0)).toMatchObject({
      kind: 'ok',
      data: { phone: '+380671234567' },
    });
    expect(await s.reject(101, 0, 'Позднее решение')).toMatchObject({
      kind: 'error',
      status: 409,
    });
    expect(
      value(
        await m.services.audit.list({
          page: 1,
          pageSize: 100,
          event: 'resume.approve',
        }),
      ).items,
    ).toHaveLength(1);
    expect(value(await s.summary({}))).toMatchObject({
      pending: 1,
      approvedToday: 127,
    });
  });
  it('trashes rejected rows, preserves the optional comment and includes trash in all-time purge', async () => {
    const m = await setup(),
      s = m.services.moderation;
    await s.reject(101, 0, 'Не подходит по условиям');
    expect(value(await s.detail(101))).toMatchObject({
      isTrash: true,
      acceptedAt: null,
    });
    expect(
      value(
        await s.list({ page: 1, pageSize: 4, accepted: false, skipped: false }),
      ).items.map((c) => c.id),
    ).not.toContain(101);
    expect(value(await s.summary({})).pending).toBe(1);
    expect(
      value(
        await m.services.audit.list({
          page: 1,
          pageSize: 100,
          event: 'resume.reject',
        }),
      ).items[0],
    ).toMatchObject({
      user: { username: 'admin' },
      body: { comment: 'Не подходит по условиям' },
    });
    const preview = value(await s.previewPurge({ sources: ['work'] }));
    expect(preview.count).toBe(1);
    await s.purge({ sources: ['work'], confirmationToken: preview.token });
    expect(await s.detail(101)).toMatchObject({ kind: 'error', status: 404 });
  });
  it('rejects stale approvals after another admin skips, but permits an explicitly reopened skip', async () => {
    const m = await setup(),
      s = m.services.moderation;
    const stale = value(await s.review(101, query));
    await m.services.auth.login('admin2', 'demo');
    await s.skip(101, stale.revision);
    await m.services.auth.login('admin', 'demo');
    expect(await s.approve(101, '+380671234567', stale.revision)).toMatchObject(
      {
        kind: 'error',
        status: 409,
      },
    );
    const fresh = value(await s.review(101, { ...query, status: 'skipped' }));
    expect(await s.approve(101, '+380671234567', fresh.revision)).toMatchObject(
      { kind: 'ok' },
    );
  });
  it('does not overwrite a winning decision while another request is pending', async () => {
    const m = await setup(),
      s = m.services.moderation;
    m.setScenario('moderation.approve', 'loading');
    const pending = s.approve(101, '+380671234567', 0);
    await s.reject(101, 0);
    m.release('moderation.approve');
    expect(await pending).toMatchObject({ kind: 'error', status: 409 });
    expect(value(await s.detail(101)).isTrash).toBe(true);
  });
  it('automatically refreshes exact approved repeats while preserving verified contact and private data', async () => {
    const m = await setup(),
      s = m.services;
    const original = value(await s.candidates.detail(1));
    await s.auth.login('client', 'demo');
    await s.candidates.setNote(1, 'Моя заметка');
    await s.candidates.setStatus(1, 'hired');
    await s.auth.login('admin', 'demo');
    await s.candidates.setNote(1, 'Заметка администратора');
    expect(
      m.receiveResume({
        ...original,
        id: 600,
        acceptedAt: null,
        fullName: 'Обновлённое имя',
        experience: 'Новый опыт',
        education: '',
        phone: '+380999999999',
      }),
    ).toMatchObject({ kind: 'automatic', candidateId: 1 });
    expect(value(await s.candidates.detail(1))).toMatchObject({
      id: 1,
      fullName: 'Обновлённое имя',
      experience: 'Новый опыт',
      education: original.education,
      phone: original.phone,
    });
    expect(await s.candidates.note(1)).toMatchObject({
      data: 'Заметка администратора',
    });
    await s.auth.login('client', 'demo');
    expect(await s.candidates.note(1)).toMatchObject({ data: 'Моя заметка' });
    expect(await s.candidates.status(1)).toMatchObject({ data: 'hired' });
    await s.auth.login('admin', 'demo');
    expect(
      value(
        await s.audit.list({
          page: 1,
          pageSize: 100,
          event: 'resume.autoapprove',
        }),
      ).items[0].user,
    ).toBeNull();
  });
  it('does not merge by name/phone, across sources or without a verified approved phone', async () => {
    const m = await setup(),
      s = m.services;
    const row = value(await s.candidates.detail(1));
    expect(
      m.receiveResume({
        ...row,
        id: 601,
        externalId: 'different',
        acceptedAt: null,
      }),
    ).toMatchObject({ kind: 'queued', candidateId: 601 });
    expect(
      m.receiveResume({
        ...row,
        id: 602,
        source: 'robotaua',
        acceptedAt: null,
      }),
    ).toMatchObject({ kind: 'queued', candidateId: 602 });
    m.addCandidate({ ...row, id: 603, externalId: 'no-phone', phone: null });
    expect(
      m.receiveResume({
        ...row,
        id: 604,
        externalId: 'no-phone',
        acceptedAt: null,
      }),
    ).toMatchObject({ kind: 'queued' });
    expect(
      value(await s.moderation.review(604, query)).duplicate,
    ).toMatchObject({
      kind: 'exact',
      candidateId: 603,
    });
  });
  it('keeps review and skip unavailable; approve and reject call live paths', async () => {
    const resume = {
      id: 101,
      source: 'work_ua',
      external_id: 'ext-101',
      full_name: 'Demo',
      job_title: 'Role',
      age: null,
      photo_url: null,
      phone: '+380501112233',
      residence_city: null,
      work_locations: null,
      work_experience: null,
      education: null,
      is_trash: false,
      created_at: '2026-12-07T00:00:00Z',
      filled_at: null,
      bumped_at: null,
      claimed_at: null,
      accepted_at: '2026-12-07T00:00:00Z',
    };
    const calls: string[] = [];
    const api = createApiServices(async (path, init) => {
      calls.push(`${init?.method ?? 'GET'} ${path}`);
      if (path.endsWith('/approve/') && init?.method === 'POST') {
        return Response.json({
          ...resume,
          phone: JSON.parse(String(init.body)).phone,
        });
      }
      if (path.endsWith('/trash/') && init?.method === 'POST') {
        return Response.json({ ...resume, is_trash: true, accepted_at: null });
      }
      return Response.json({ detail: 'unexpected' }, { status: 500 });
    });

    expect(await api.moderation.review(101, query)).toMatchObject({
      kind: 'unavailable',
    });
    expect(await api.moderation.skip(101, 0)).toMatchObject({
      kind: 'unavailable',
      capability: 'A11',
    });
    expect(calls).toEqual([]);

    expect(await api.moderation.approve(101, '+380501112233', 0)).toMatchObject(
      {
        kind: 'ok',
        data: { id: 101, phone: '+380501112233' },
      },
    );
    expect(
      await api.moderation.reject(101, 0, 'Необязательный текст'),
    ).toMatchObject({ kind: 'ok' });
    expect(calls).toEqual([
      'POST /api/v1/admin/resumes/101/approve/',
      'POST /api/v1/admin/resumes/101/trash/',
    ]);
  });
});
