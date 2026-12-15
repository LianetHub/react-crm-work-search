import type { Operations } from './generated/dto';
import { operations, schemas } from './generated/schemas';
import { matchesSchema } from './schema';
import { readApiError } from './errors';
import { serializeQuery, type QueryValue } from './query';
import { type Result } from './contracts';

export type Transport = (path: string, init?: RequestInit) => Promise<Response>;
export type OperationId = keyof Operations;
export type OperationInput<K extends OperationId> = Operations[K]['input'];
export type OperationResponse<K extends OperationId> =
    Operations[K]['response'];

function invalidRequest(): Result<never> {
    return {
        kind: 'error',
        code: 'validation',
        message: 'Запрос не соответствует опубликованной схеме.',
    };
}

function normalizeRequestBody(body: unknown): unknown {
    if (body === undefined) {
        return undefined;
    }

    if (
        body &&
        typeof body === 'object' &&
        'photo' in body &&
        body.photo instanceof File
    ) {
        return Object.fromEntries(
            Object.entries(body).filter(([, value]) => value !== undefined),
        );
    }
    return JSON.parse(
        JSON.stringify(body, (_key, value: unknown) => {
            // JSON.stringify otherwise silently turns these numbers into null.
            if (typeof value === 'number' && !Number.isFinite(value)) {
                throw new TypeError('Request numbers must be finite');
            }

            return value;
        }),
    );
}

function encodeBody(body: unknown): RequestInit {
    if (body === undefined) {
        return {};
    }
    if (
        body &&
        typeof body === 'object' &&
        'photo' in body &&
        body.photo instanceof File
    ) {
        const form = new FormData();
        for (const [field, value] of Object.entries(body)) {
            if (value === null) {
                throw new TypeError('Clear fields with JSON');
            }
            form.append(field, value instanceof File ? value : String(value));
        }
        return { body: form };
    }
    return {
        body: JSON.stringify(body),
        headers: { 'Content-Type': 'application/json' },
    };
}

/** A typed HTTP boundary. Domain/UI adapters never choose response schemas themselves. */
export function createWireClient(transport: Transport) {
    return async function request<K extends OperationId>(
        operationId: K,
        input: OperationInput<K>,
        signal?: AbortSignal,
    ): Promise<Result<OperationResponse<K>>> {
        const operation = operations[operationId];
        const args = input as {
            path?: Record<string, number>;
            query?: Record<string, QueryValue>;
            body?: unknown;
        };
        let body: unknown;
        try {
            body = normalizeRequestBody(args.body);
        } catch {
            return invalidRequest();
        }
        const query = Object.fromEntries(
            Object.entries(args.query ?? {}).filter(
                ([, value]) => value !== undefined,
            ),
        );
        const pathParams = args.path ?? {};
        const invalid =
            !matchesSchema(query, operation.query, schemas) ||
            !matchesSchema(pathParams, operation.pathParams, schemas) ||
            Object.values(pathParams).some(
                (value) => !Number.isInteger(value) || value < 1,
            ) ||
            [
                query.page,
                query.admins_page,
                query.users_page,
                query.work_ua_page,
                query.robota_ua_page,
            ].some(
                (value) =>
                    value !== undefined &&
                    (!Number.isInteger(value) || Number(value) < 1),
            ) ||
            (query.page_size !== undefined &&
                (!Number.isInteger(query.page_size) ||
                    Number(query.page_size) < 1 ||
                    Number(query.page_size) > 100)) ||
            (body === undefined
                ? operation.bodyRequired
                : !operation.body ||
                  !matchesSchema(body, operation.body, schemas));
        if (operationId === 'admin_resumes_purge_destroy') {
            const sources = (
                input as OperationInput<'admin_resumes_purge_destroy'>
            ).body?.source;
            if (
                !Array.isArray(sources) ||
                !sources.length ||
                new Set(sources).size !== sources.length
            ) {
                return invalidRequest();
            }
        }
        if (invalid) {
            return invalidRequest();
        }
        const path = operation.path.replace(/\{(\w+)\}/g, (_, key: string) =>
            encodeURIComponent(String(pathParams[key])),
        );
        const search = serializeQuery(query);
        let encoded: RequestInit;
        try {
            encoded = encodeBody(body);
        } catch {
            return invalidRequest();
        }
        let response: Response;
        try {
            response = await transport(search ? `${path}?${search}` : path, {
                method: operation.method,
                ...(signal ? { signal } : {}),
                ...encoded,
            });
        } catch {
            return {
                kind: 'error',
                code: 'network',
                message: 'Нет соединения с сервером.',
            };
        }
        const requestId = response.headers.get('X-Request-ID') || undefined;
        const metadata = {
            status: response.status,
            ...(requestId ? { requestId } : {}),
        };
        if (!response.ok) {
            const error = await readApiError(response);

            return {
                kind: 'error',
                code: 'http',
                message: error.message,
                fields: error.fields,
                details: error.details,
                ...metadata,
            };
        }
        const schema = operation.responses[String(response.status)];
        if (schema === undefined) {
            return {
                kind: 'error',
                code: 'contract',
                message: 'Сервер вернул неожиданный HTTP-статус.',
                ...metadata,
            };
        }
        if (response.status === 204 && schema === null) {
            return {
                kind: 'ok',
                data: undefined as OperationResponse<K>,
                ...metadata,
            };
        }
        let data: unknown;
        try {
            data = await response.json();
        } catch {
            return {
                kind: 'error',
                code: 'contract',
                message: 'Сервер вернул некорректный JSON.',
                ...metadata,
            };
        }
        if (schema && !matchesSchema(data, schema, schemas)) {
            return {
                kind: 'error',
                code: 'contract',
                message: 'Ответ сервера не соответствует опубликованной схеме.',
                ...metadata,
            };
        }

        return { kind: 'ok', data: data as OperationResponse<K>, ...metadata };
    };
}

export type WireClient = ReturnType<typeof createWireClient>;
