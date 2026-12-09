import { expect, test } from 'vitest';
import { createApiServices } from '../src/shared/api/services';
import { matchesSchema } from '../src/shared/api/schema';
import { deniedSource } from '../src/entities/subscription';
import { buildQueueReview } from '../src/features/queue';
import { candidateExample } from './support/contract-examples';

test('city creation leaves omitted settings to server defaults', async () => {
    let sent: unknown;
    const api = createApiServices(async (_path, init) => {
        sent = JSON.parse(String(init?.body));
        return Response.json({ detail: 'test validation' }, { status: 400 });
    });
    await api.cities.create({ name: 'Киев' });
    expect(sent).toEqual({ name: 'Киев' });
});

test('unsupported city catalog is not reported as a successful empty list', async () => {
    const api = createApiServices(async () => {
        throw new Error('No endpoint');
    });
    expect(await api.cities.search('Киев')).toMatchObject({
        kind: 'unavailable',
    });
});

test('unexpected successful status is a contract error with request ID', async () => {
    const api = createApiServices(async () =>
        Response.json(
            { status: 'new' },
            {
                status: 202,
                headers: { 'X-Request-ID': 'diagnostic-id' },
            },
        ),
    );
    expect(await api.candidates.status(1)).toMatchObject({
        kind: 'error',
        code: 'contract',
        status: 202,
        requestId: 'diagnostic-id',
    });
});

test('invalid date-time does not pass schema validation', () => {
    expect(
        matchesSchema('yesterday', { type: 'string', format: 'date-time' }, {}),
    ).toBe(false);
});

test('absence of active subscriptions does not deny server-managed historical access', () => {
    expect(deniedSource([], 'work', '2026-12-08T00:00:00Z')).toBeUndefined();
});

test('queue cache cannot invent duplicate checks or administrator audit events', () => {
    const review = buildQueueReview(candidateExample, [candidateExample]);
    expect(review.duplicate.kind).toBe('unknown');
    expect(review.lastAction).toBeNull();
});

test('unsupported rejection comment is not silently discarded', async () => {
    let sent = false;
    const api = createApiServices(async () => {
        sent = true;
        return new Response(null, { status: 204 });
    });
    expect(
        await api.moderation.reject(12, 0, 'Keep this comment'),
    ).toMatchObject({ kind: 'unavailable' });
    expect(sent).toBe(false);
});
