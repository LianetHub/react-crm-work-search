import { it, expect } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import {
    activityPeriod,
    activityLocation,
    activityUrl,
    eventLabel,
    AUDIT_EVENT_LABELS,
} from '../src/shared/api/activity';
import spec from '../scripts/contracts/openapi.json';

it('never sends unsupported filters or invents delivery in API mode', async () => {
    let calls = 0;
    const api = createApiServices(async () => {
        calls++;
        throw Error('unexpected request');
    });
    for (const result of [
        await api.audit.list({ page: 1, pageSize: 6, event: 'resume.skip' }),
        await api.audit.list({ page: 1, pageSize: 6, objectType: 'settings' }),
    ])
        expect(result.kind).toBe('unavailable');
    expect(calls).toBe(0);
});

it('offers exactly the published audit events and ignores retired UI filters', () => {
    const parameter = spec.paths[
        '/api/v1/admin/audit-logs/'
    ].get.parameters.find((item) => item.name === 'event');
    expect(Object.keys(AUDIT_EVENT_LABELS)).toEqual(parameter?.schema.enum);
    const selection = activityLocation(
        '?actor=system&username=admin&event=settings.bot',
    );
    expect(selection).not.toHaveProperty('system');
    expect(selection).not.toHaveProperty('username');
    expect(selection.event).toBeUndefined();
    expect(activityUrl(selection)).toBe('/admin/activity');
    expect(eventLabel('resume.trashed')).toBe('Резюме отклонено');
    expect(eventLabel('city.updated')).toBe('Город изменён');
});

it.each([
    ['parser_instance.started', 'parser_instance'],
    ['robota_account.updated', 'robota_account'],
])('sends the published audit filters for %s', async (event, objectType) => {
    let url: URL | undefined;
    const api = createApiServices(async (path) => {
        url = new URL(path, 'https://example.test');
        return Response.json({
            count: 0,
            total_pages: 1,
            current_page: 1,
            page_size: 9,
            items_on_page: 0,
            results: [],
            next: null,
            previous: null,
        });
    });
    const result = await api.audit.list({
        page: 1,
        pageSize: 9,
        event,
        objectType,
    });
    expect(result.kind).toBe('ok');
    expect(url?.searchParams.get('event')).toBe(event);
    expect(url?.searchParams.get('object_type')).toBe(objectType);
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
