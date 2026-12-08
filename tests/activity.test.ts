import { it, expect } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import {
  activityPeriod,
  activityLocation,
  activityUrl,
  eventLabel,
} from '../src/shared/api/activity';

it('never sends unsupported filters or invents delivery in API mode', async () => {
  let calls = 0;
  const api = createApiServices(async () => {
    calls++;
    throw Error('unexpected request');
  });
  for (const result of [
    await api.audit.employees(),
    await api.audit.summary(),
    await api.audit.list({ page: 1, pageSize: 6, system: true }),
    await api.audit.list({ page: 1, pageSize: 6, event: 'resume.skip' }),
  ])
    expect(result.kind).toBe('unavailable');
  expect(calls).toBe(0);
});

it('uses inclusive Kyiv dates with exclusive UTC end and preserves invalid URLs', () => {
  expect(
    activityPeriod(
      { from: '2026-03-29', to: '2026-03-29' },
      '2026-12-06T09:00:00Z',
    ),
  ).toMatchObject({
    kind: 'ok',
    data: {
      startAt: '2026-03-28T22:00:00.000Z',
      endAt: '2026-03-29T21:00:00.000Z',
    },
  });
  expect(
    activityPeriod(
      { from: '2026-12-06', to: '2026-12-06' },
      '2026-12-06T09:00:00Z',
    ),
  ).toMatchObject({
    kind: 'ok',
    data: { endAt: '2026-12-06T09:00:00.000Z' },
  });
  for (const q of [
    { from: '2026-02-31', to: '2026-03-01' },
    { from: '2026-12-07', to: '2026-12-07' },
    { from: '2026-12-05' },
    { from: '2026-12-05', to: '2026-12-04' },
  ])
    expect(activityPeriod(q, '2026-12-06T09:00:00Z').kind).toBe('error');
  const q = activityLocation(
    '?username=admin&event=resume.approved&from=bad&to=2026-12-02&page=2',
  );
  expect(activityLocation(activityUrl(q).split('?')[1])).toEqual(q);
  expect(eventLabel('future.event')).toBe('future.event');
});
