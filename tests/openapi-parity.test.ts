import { describe, expect, it } from 'vitest';
import spec from '../scripts/contracts/openapi.json';
import { operations, schemas } from '../src/shared/api/generated/schemas';
import type { Schema } from '../src/shared/api/schema';

interface DocumentedOperation {
    operationId: string;
    parameters?: {
        name: string;
        in: string;
        required?: boolean;
        schema: Schema;
    }[];
    requestBody?: {
        required?: boolean;
        content: Record<string, { schema: Schema }>;
    };
    responses: Record<string, { content?: Record<string, { schema: Schema }> }>;
}

const documented = spec as unknown as {
    components: { schemas: Record<string, Schema> };
    paths: Record<string, Record<string, DocumentedOperation>>;
};

type Direction = 'request' | 'response';

// Compare the source and generated boundaries directly, without invoking the
// generator or its overrides. New undocumented exceptions must fail this audit.
function assertSchema(
    source: Schema,
    actual: Schema,
    direction: Direction,
    location: string,
) {
    for (const key of [
        'type',
        'nullable',
        'enum',
        'format',
        'minimum',
        'maximum',
        'minLength',
        'maxLength',
        'default',
    ]) {
        expect(actual[key], `${location}.${key}`).toEqual(source[key]);
    }

    const pattern =
        location === 'CurrentUser.username'
            ? '^[\\p{L}\\p{N}_.@+\\-]+$'
            : source.pattern;
    expect(actual.pattern, `${location}.pattern`).toBe(pattern);
    const reference = source.$ref
        ? `${source.$ref}${direction === 'request' ? 'Request' : ''}`
        : undefined;
    expect(actual.$ref, `${location}.$ref`).toBe(reference);

    const properties = Object.entries(source.properties ?? {}).filter(
        ([, property]) =>
            !(direction === 'request' ? property.readOnly : property.writeOnly),
    );
    const names = properties.map(([name]) => name);
    expect(Object.keys(actual.properties ?? {}).sort(), location).toEqual(
        names.toSorted(),
    );
    expect((actual.required ?? []).toSorted(), `${location}.required`).toEqual(
        (source.required ?? [])
            .filter((name) => names.includes(name))
            .toSorted(),
    );

    for (const [name, property] of properties) {
        assertSchema(
            property,
            actual.properties![name],
            direction,
            `${location}.${name}`,
        );
    }
    for (const key of ['allOf', 'oneOf', 'anyOf'] as const) {
        expect(actual[key]?.length, `${location}.${key}`).toBe(
            source[key]?.length,
        );
        source[key]?.forEach((entry, index) => {
            assertSchema(
                entry,
                actual[key]![index],
                direction,
                `${location}.${key}[${index}]`,
            );
        });
    }
    if (source.items) {
        assertSchema(source.items, actual.items!, direction, `${location}[]`);
    }
    if (typeof source.additionalProperties === 'object') {
        assertSchema(
            source.additionalProperties,
            actual.additionalProperties as Schema,
            direction,
            `${location}.*`,
        );
    } else {
        const additional =
            direction === 'request' && source.properties
                ? (source.additionalProperties ?? false)
                : source.additionalProperties;
        expect(
            actual.additionalProperties,
            `${location}.additionalProperties`,
        ).toBe(additional);
    }
}

describe('OpenAPI 08.12 field parity', () => {
    for (const [name, schema] of Object.entries(
        documented.components.schemas,
    )) {
        for (const direction of ['request', 'response'] as const) {
            it(`${name}: ${direction} fields, constraints and required/nullable flags`, () => {
                const generatedName =
                    direction === 'request' ? `${name}Request` : name;
                assertSchema(schema, schemas[generatedName], direction, name);
            });
        }
    }

    it('has only the documented components plus the explicit token response correction', () => {
        const names = [
            ...Object.keys(documented.components.schemas),
            'AuthTokenPair',
        ];
        expect(Object.keys(schemas).sort()).toEqual(
            names.flatMap((name) => [name, `${name}Request`]).sort(),
        );
        expect(schemas.AuthTokenPair).toMatchObject({
            required: ['access', 'refresh'],
            properties: {
                access: { type: 'string' },
                refresh: { type: 'string' },
            },
        });
    });
});

describe('OpenAPI 08.12 operation parity', () => {
    const ids: string[] = [];

    for (const [path, methods] of Object.entries(documented.paths)) {
        for (const [method, operation] of Object.entries(methods)) {
            ids.push(operation.operationId);
            it(`${method.toUpperCase()} ${path}: parameters, body and all response codes`, () => {
                const actual = operations[operation.operationId];
                expect(actual.method).toBe(method.toUpperCase());
                expect(actual.path).toBe(path);
                expect(actual.bodyRequired).toBe(
                    operation.requestBody?.required ?? false,
                );

                for (const location of ['query', 'path'] as const) {
                    const parameters = (operation.parameters ?? []).filter(
                        (parameter) => parameter.in === location,
                    );
                    const schema =
                        actual[location === 'query' ? 'query' : 'pathParams'];
                    expect(Object.keys(schema.properties!).sort()).toEqual(
                        parameters.map((parameter) => parameter.name).sort(),
                    );
                    expect(schema.required!.toSorted()).toEqual(
                        parameters
                            .filter((parameter) => parameter.required)
                            .map((parameter) => parameter.name)
                            .sort(),
                    );
                    for (const parameter of parameters) {
                        assertSchema(
                            parameter.schema,
                            schema.properties![parameter.name],
                            'request',
                            parameter.name,
                        );
                    }
                }

                const body =
                    operation.requestBody?.content['application/json']?.schema;
                if (body) {
                    assertSchema(body, actual.body!, 'request', `${path}.body`);
                } else {
                    expect(actual.body).toBeNull();
                }

                expect(Object.keys(actual.responses).sort()).toEqual(
                    Object.keys(operation.responses).sort(),
                );
                for (const [code, response] of Object.entries(
                    operation.responses,
                )) {
                    if (
                        operation.operationId === 'token_create' &&
                        code === '200'
                    ) {
                        expect(actual.responses[code]).toEqual({
                            $ref: '#/components/schemas/AuthTokenPair',
                        });
                        continue;
                    }
                    const schema =
                        response.content?.['application/json']?.schema;
                    if (schema) {
                        assertSchema(
                            schema,
                            actual.responses[code]!,
                            'response',
                            `${path}.${code}`,
                        );
                    } else {
                        expect(actual.responses[code]).toBeNull();
                    }
                }
            });
        }
    }

    it('covers exactly all 24 operations', () => {
        expect(ids).toHaveLength(24);
        expect(Object.keys(operations).sort()).toEqual(ids.sort());
    });
});
