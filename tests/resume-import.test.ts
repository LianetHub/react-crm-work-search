import { describe, expect, it } from 'vitest';
import { createMockServices } from '../src/shared/mocks/services';
import { createApiServices } from '../src/shared/api/services';
import { parseResumeLink } from '../src/shared/lib/resume-link';
import type { ImportPreview, Result } from '../src/shared/api/contracts';
const value = <T>(r: Result<T>): T => {
  if (r.kind !== 'ok') throw Error(JSON.stringify(r));
  return r.data;
};
const ready = (r: Result<ImportPreview>) => {
  const p = value(r);
  if (p.kind !== 'ready') throw Error('Expected preview');
  return p;
};
const work = 'https://www.work.ua/resumes/1234567/';
const robota = 'https://robota.ua/candidates/1234567';
async function setup() {
  const m = createMockServices();
  await m.services.auth.login('admin', 'demo');
  return m;
}
describe('D38/D39 import', () => {
  it('recognizes both sources, canonicalizes tracking links and rejects other addresses', () => {
    expect(parseResumeLink('  ' + work + '?utm_source=demo#top ')).toEqual({
      source: 'work',
      externalId: '1234567',
      url: work,
    });
    expect(
      parseResumeLink('https://www.robota.ua/candidates/1234567/'),
    ).toEqual({
      source: 'robotaua',
      externalId: '1234567',
      url: robota,
    });
    for (const url of [
      'http://work.ua/resumes/1/',
      'https://work.ua.evil.test/resumes/1',
      'https://work.ua@evil.test/resumes/1',
      'https://user@work.ua/resumes/1',
      'https://work.ua:8443/resumes/1',
      'https://work.ua/jobs/1',
      'https://robota.ua/candidates/all',
      'javascript:alert(1)',
      'https://work.ua/resumes/0/',
    ])
      expect(parseResumeLink(url)).toBeNull();
  });
  it('previews without writing, then publishes each source after a valid phone and audits once', async () => {
    const m = await setup(),
      s = m.services;
    const before = value(
      await s.candidates.list({ page: 1, pageSize: 100 }),
    ).count;
    for (const url of [work, robota]) {
      const p = ready(await s.import.preview(url));
      expect(p.candidate).not.toHaveProperty('acceptedAt');
      expect(
        value(
          await s.audit.list({
            page: 1,
            pageSize: 100,
            event: 'resume.import',
          }),
        ).count,
      ).toBe(url === work ? 0 : 1);
      expect(
        await s.import.importResume({
          previewToken: p.token,
          phone: '+380 67 12',
        }),
      ).toMatchObject({ kind: 'error', code: 'validation' });
      const created = value(
        await s.import.importResume({
          previewToken: p.token,
          phone: '+380 (67) 123-45-67',
        }),
      );
      expect(created).toMatchObject({
        kind: 'created',
        candidate: { phone: '+380671234567', isTrash: false },
      });
      expect(created.candidate.acceptedAt).toBeTruthy();
      expect(value(await s.moderation.detail(created.candidate.id)).id).toBe(
        created.candidate.id,
      );
      const repeat = value(
        await s.import.importResume({
          previewToken: p.token,
          phone: '+380999999999',
        }),
      );
      expect(repeat.candidate.id).toBe(created.candidate.id);
      expect(repeat.candidate.phone).toBe('+380671234567');
    }
    expect(
      value(await s.candidates.list({ page: 1, pageSize: 100 })).count,
    ).toBe(before + 2);
    expect(
      value(
        await s.audit.list({ page: 1, pageSize: 100, event: 'resume.import' }),
      ).count,
    ).toBe(2);
  });
  it('returns an existing skipped or rejected resume without overwriting its decision', async () => {
    const m = await setup(),
      s = m.services;
    const row = value(await s.moderation.detail(101));
    m.addQueueCandidate({ ...row, id: 501, externalId: '1234567' });
    await s.moderation.skip(501, 0);
    expect(await s.import.preview(work)).toMatchObject({
      kind: 'ok',
      data: { kind: 'duplicate', candidate: { id: 501 } },
    });
    await s.moderation.reject(501, 1, 'Сохранить решение');
    expect(await s.import.preview(work)).toMatchObject({
      kind: 'ok',
      data: { kind: 'duplicate', candidate: { id: 501, isTrash: true } },
    });
  });
  it('rechecks duplicates at commit and keeps one record under concurrent confirmations', async () => {
    const m = await setup(),
      s = m.services;
    const a = ready(await s.import.preview(work)),
      b = ready(await s.import.preview(work));
    const results = await Promise.all([
      s.import.importResume({ previewToken: a.token, phone: '+380671234567' }),
      s.import.importResume({ previewToken: b.token, phone: '+380999999999' }),
    ]);
    expect(results.map((r) => value(r).kind)).toEqual(['created', 'existing']);
    expect(value(results[0]).candidate.id).toBe(value(results[1]).candidate.id);
    expect(
      value(
        await s.audit.list({ page: 1, pageSize: 100, event: 'resume.import' }),
      ).count,
    ).toBe(1);
  });
  it('protects preview ownership and leaves failed requests retryable', async () => {
    const m = await setup(),
      s = m.services,
      p = ready(await s.import.preview(work));
    await s.auth.login('admin2', 'demo');
    expect(
      await s.import.importResume({
        previewToken: p.token,
        phone: '+380671234567',
      }),
    ).toMatchObject({ kind: 'error', status: 409 });
    await s.auth.login('admin', 'demo');
    m.setScenario('import.importResume', 'error');
    expect(
      await s.import.importResume({
        previewToken: p.token,
        phone: '+380671234567',
      }),
    ).toMatchObject({ kind: 'error', status: 503 });
    m.setScenario('import.importResume', 'success');
    expect(
      await s.import.importResume({
        previewToken: p.token,
        phone: '+380671234567',
      }),
    ).toMatchObject({ kind: 'ok', data: { kind: 'created' } });
    expect(
      await s.import.preview('https://work.ua/resumes/999999999/'),
    ).toMatchObject({
      kind: 'error',
      status: 404,
    });
    await s.auth.login('client', 'demo');
    expect(await s.import.preview(work)).toMatchObject({
      kind: 'error',
      status: 403,
    });
  });
  it('keeps preview unavailable and posts import by source and external_id', async () => {
    const calls: { path: string; body: unknown }[] = [];
    const s = createApiServices(async (path, init) => {
      calls.push({
        path: `${init?.method ?? 'GET'} ${path}`,
        body: init?.body ? JSON.parse(String(init.body)) : undefined,
      });
      return Response.json({
        id: 9001,
        source: 'work_ua',
        external_id: '1234567',
        full_name: 'Imported',
        job_title: 'Role',
        age: null,
        photo_url: null,
        phone: '+380671234567',
        residence_city: null,
        work_locations: null,
        work_experience: null,
        education: null,
        is_trash: false,
        created_at: '2026-12-07T00:00:00Z',
        filled_at: '2026-12-07T00:00:00Z',
        bumped_at: '2026-12-07T00:00:00Z',
        claimed_at: null,
        accepted_at: '2026-12-07T00:00:00Z',
      });
    });

    expect(await s.import.preview(work)).toMatchObject({
      kind: 'unavailable',
      capability: 'A08',
    });
    expect(
      await s.import.importResume({
        previewToken: 'local',
        phone: '+380671234567',
      }),
    ).toMatchObject({ kind: 'unavailable', capability: 'A08' });
    expect(calls).toEqual([]);

    const created = await s.import.importResume({
      source: 'work',
      externalId: '1234567',
      phone: '+380671234567',
    });
    expect(created).toMatchObject({
      kind: 'ok',
      data: { kind: 'created', candidate: { id: 9001, externalId: '1234567' } },
    });
    expect(calls).toEqual([
      {
        path: 'POST /api/v1/admin/resumes/import/',
        body: {
          source: 'work_ua',
          external_id: '1234567',
          phone: '+380671234567',
        },
      },
    ]);
  });
  it('restores synthetic imported records after reload, without persisting preview tokens', async () => {
    const saved = new Map<string, string>(),
      storage = {
        getItem: (k: string) => saved.get(k) ?? null,
        setItem: (k: string, v: string) => {
          saved.set(k, v);
        },
        removeItem: (k: string) => {
          saved.delete(k);
        },
      };
    const first = createMockServices(storage);
    await first.services.auth.login('admin', 'demo');
    const preview = ready(await first.services.import.preview(work));
    const created = value(
      await first.services.import.importResume({
        previewToken: preview.token,
        phone: '+380671234567',
      }),
    );
    const next = createMockServices(storage);
    await next.services.auth.login('admin', 'demo');
    expect(
      value(await next.services.moderation.detail(created.candidate.id)),
    ).toMatchObject(created.candidate);
    expect(
      value(
        await next.services.audit.list({
          page: 1,
          pageSize: 100,
          event: 'resume.import',
        }),
      ).count,
    ).toBe(1);
    expect(
      await next.services.import.importResume({
        previewToken: preview.token,
        phone: '+380671234567',
      }),
    ).toMatchObject({ kind: 'error', status: 409 });
    next.reset();
    expect(saved.has('crm-demo-imports-v1')).toBe(false);
  });
});
