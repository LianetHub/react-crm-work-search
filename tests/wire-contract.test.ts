import { expect, test } from 'vitest';
import spec from '../scripts/contracts/openapi.json';
import {
    createWireClient,
    type OperationId,
    type OperationInput,
} from '../src/shared/api/wire';
import { operations, schemas } from '../src/shared/api/generated/schemas';
import { matchesSchema } from '../src/shared/api/schema';
import { createApiServices } from '../src/shared/api/services';

interface Media {
    schema?: unknown;
    examples?: Record<string, { value: unknown }>;
}
interface DocumentedOperation {
    operationId: OperationId;
    requestBody?: { content: Record<string, Media> };
    responses: Record<string, { content?: Record<string, Media> }>;
}
const documented = Object.values(spec.paths).flatMap((item) =>
    Object.values(item),
) as DocumentedOperation[];

function inputFor(operation: DocumentedOperation): OperationInput<OperationId> {
    const id = operation.operationId;
    const body = Object.values(
        operation.requestBody?.content['application/json']?.examples ?? {},
    )[0]?.value;
    const path = operations[id].path.includes('{id}') ? { id: 12 } : undefined;
    if (id === 'token_create')
        return { body: { username: 'test', password: 'test' } };
    if (id === 'token_refresh_create')
        return { body: { refresh: 'test-refresh' } };
    if (id === 'token_verify_create') return { body: { token: 'test-token' } };
    if (id === 'admin_resumes_statistics_retrieve')
        return {
            query: {
                start_at: '2026-11-24T21:00:00Z',
                end_at: '2026-11-25T21:00:00Z',
            },
        };
    return {
        ...(path ? { path } : {}),
        ...(body === undefined ? {} : { body }),
    } as OperationInput<OperationId>;
}

for (const operation of documented) {
    const id = operation.operationId;
    for (const [status, response] of Object.entries(operation.responses)) {
        for (const [name, example] of Object.entries(
            response.content?.['application/json']?.examples ?? {},
        )) {
            test(`${id}: published ${status} response ${name} is preserved`, async () => {
                const wire = createWireClient(async () =>
                    Response.json(example.value, {
                        status: Number(status),
                        headers: { 'X-Request-ID': 'documentation-request' },
                    }),
                );
                if (id === 'admin_resumes_purge_destroy') {
                    expect(
                        matchesSchema(
                            example.value,
                            operations[id].responses[status]!,
                            schemas,
                        ),
                    ).toBe(true);
                    expect(await wire(id, {})).toMatchObject({
                        kind: 'unavailable',
                    });
                    return;
                }
                const result = await wire(id, inputFor(operation));
                if (Number(status) < 300) {
                    expect(result).toEqual({
                        kind: 'ok',
                        data: example.value,
                        status: Number(status),
                        requestId: 'documentation-request',
                    });
                } else {
                    expect(result).toMatchObject({
                        kind: 'error',
                        code: 'http',
                        status: Number(status),
                        details: example.value,
                        requestId: 'documentation-request',
                    });
                }
            });
        }
    }
    for (const [name, example] of Object.entries(
        operation.requestBody?.content['application/json']?.examples ?? {},
    )) {
        test(`${id}: published request ${name} reaches transport unchanged`, async () => {
            let sent: unknown;
            const wire = createWireClient(async (path, init) => {
                expect(path).toBe(operations[id].path.replace('{id}', '12'));
                expect(init?.method).toBe(operations[id].method);
                expect(init?.headers).toEqual({
                    'Content-Type': 'application/json',
                });
                sent = JSON.parse(String(init?.body));
                return Response.json(
                    { detail: 'Boundary reached' },
                    { status: 400 },
                );
            });
            await wire(id, {
                ...inputFor(operation),
                body: example.value,
            } as OperationInput<OperationId>);
            expect(sent).toEqual(example.value);
        });
    }
}

test('DELETE handles 204 without attempting to parse JSON or sending a body', async () => {
    const wire = createWireClient(async (path, init) => {
        expect(path).toBe('/api/v1/admin/resumes/12/');
        expect(init).toEqual({ method: 'DELETE' });
        return new Response(null, {
            status: 204,
            headers: { 'X-Request-ID': 'delete-request' },
        });
    });
    expect(await wire('admin_resumes_destroy', { path: { id: 12 } })).toEqual({
        kind: 'ok',
        data: undefined,
        status: 204,
        requestId: 'delete-request',
    });
});

test('token refresh request excludes readOnly access; response excludes writeOnly refresh', async () => {
    const wire = createWireClient(async (_path, init) => {
        expect(init?.body).toBe('{"refresh":"test-refresh"}');
        return Response.json({ access: 'test-access' });
    });
    expect(
        await wire('token_refresh_create', {
            body: { refresh: 'test-refresh' },
        }),
    ).toMatchObject({ kind: 'ok', data: { access: 'test-access' } });
});

test('token verify accepts the documented response projection without echoing the secret', async () => {
    const wire = createWireClient(async () => Response.json({}));
    expect(
        await wire('token_verify_create', { body: { token: 'test-token' } }),
    ).toMatchObject({ kind: 'ok', data: {} });
});

test('paginated adapter preserves links, items_on_page, nulls and request ID', async () => {
    const body =
        spec.paths['/api/v1/client/resumes/'].get.responses['200'].content[
            'application/json'
        ].examples['Резюме,ПоднятоеВоВремяПодписки'].value;
    const api = createApiServices(async () =>
        Response.json(body, { headers: { 'X-Request-ID': 'page-request' } }),
    );
    expect(await api.candidates.list({ page: 1, pageSize: 9 })).toMatchObject({
        kind: 'ok',
        requestId: 'page-request',
        data: {
            itemsOnPage: 1,
            next: null,
            previous: null,
            items: [
                { id: 12, photoUrl: null, visibleAt: '2026-11-26T10:05:00Z' },
            ],
        },
    });
});

test('invalid IDs, pagination and unexpected query values never reach transport', async () => {
    const wire = createWireClient(async () => {
        throw new Error('Must not send');
    });
    expect(
        await wire('admin_cities_list', { query: { page_size: 101 } }),
    ).toMatchObject({ kind: 'error', code: 'validation' });
    expect(
        await wire('admin_cities_retrieve', { path: { id: -1 } }),
    ).toMatchObject({ kind: 'error', code: 'validation' });
    expect(
        await wire('client_resumes_list', {
            query: { ordering: 'invalid' },
        } as never),
    ).toMatchObject({ kind: 'error', code: 'validation' });
});

test.each([NaN, Infinity, -Infinity])(
    'invalid numeric input %s is not silently serialized as nullable age',
    async (age) => {
        let sent = false;
        const wire = createWireClient(async () => {
            sent = true;
            return Response.json(
                { detail: 'Unexpected request' },
                { status: 400 },
            );
        });

        const result = await wire('admin_resumes_create', {
            body: {
                source: 'work_ua',
                full_name: 'Test Candidate',
                job_title: 'Manager',
                phone: '+12025550123',
                age,
            },
        });

        expect(result).toMatchObject({ kind: 'error', code: 'validation' });
        expect(sent).toBe(false);
    },
);

test('a non-JSON request body returns validation failure without throwing', async () => {
    const body: Record<string, unknown> = { name: 'Test city' };
    body.self = body;
    const wire = createWireClient(async () => {
        throw new Error('Must not send');
    });

    await expect(
        wire('admin_cities_create', { body } as never),
    ).resolves.toMatchObject({ kind: 'error', code: 'validation' });
});
