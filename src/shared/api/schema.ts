import { photoError } from '../lib/photo-error';
export interface Schema {
    [metadata: string]: unknown;
    $ref?: string;
    type?: string;
    nullable?: boolean;
    enum?: readonly unknown[];
    allOf?: Schema[];
    oneOf?: Schema[];
    anyOf?: Schema[];
    items?: Schema;
    properties?: Record<string, Schema>;
    required?: string[];
    additionalProperties?: boolean | Schema;
    minimum?: number;
    maximum?: number;
    maxItems?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    format?: string;
}

export interface OperationSchema {
    method: string;
    path: string;
    query: Schema;
    pathParams: Schema;
    body: Schema | null;
    bodyRequired: boolean;
    responses: Record<string, Schema | null>;
}

/** Validate the subset of OpenAPI 3.0 used by the checked-in contract. */
export function matchesSchema(
    value: unknown,
    schema: Schema,
    schemas: Record<string, Schema>,
): boolean {
    if (schema.nullable && value === null) {
        return true;
    }
    if (schema.$ref) {
        const target = schemas[schema.$ref.split('/').at(-1)!];

        return !!target && matchesSchema(value, target, schemas);
    }
    if (schema.enum && !schema.enum.includes(value)) {
        return false;
    }
    if (
        schema.allOf &&
        !schema.allOf.every((s) => matchesSchema(value, s, schemas))
    ) {
        return false;
    }
    if (
        schema.oneOf &&
        schema.oneOf.filter((s) => matchesSchema(value, s, schemas)).length !==
            1
    ) {
        return false;
    }
    if (
        schema.anyOf &&
        !schema.anyOf.some((s) => matchesSchema(value, s, schemas))
    ) {
        return false;
    }
    switch (schema.type) {
        case 'string':
            if (schema.format === 'binary') {
                return value instanceof File && !photoError(value);
            }
            return (
                typeof value === 'string' &&
                (schema.minLength === undefined ||
                    value.length >= schema.minLength) &&
                (schema.maxLength === undefined ||
                    value.length <= schema.maxLength) &&
                (!schema.pattern ||
                    new RegExp(schema.pattern, 'u').test(value)) &&
                matchesFormat(value, schema.format)
            );
        case 'integer':
        case 'number':
            return (
                typeof value === 'number' &&
                Number.isFinite(value) &&
                (schema.type !== 'integer' || Number.isInteger(value)) &&
                (schema.minimum === undefined || value >= schema.minimum) &&
                (schema.maximum === undefined || value <= schema.maximum)
            );
        case 'boolean':
            return typeof value === 'boolean';
        case 'array':
            return (
                Array.isArray(value) &&
                (schema.maxItems === undefined ||
                    value.length <= schema.maxItems) &&
                value.every((v) =>
                    matchesSchema(v, schema.items || {}, schemas),
                )
            );
        case 'object': {
            if (
                typeof value !== 'object' ||
                value === null ||
                Array.isArray(value)
            ) {
                return false;
            }
            const record = value as Record<string, unknown>;
            if (schema.required?.some((key) => !(key in record))) {
                return false;
            }

            return Object.entries(record).every(([key, entry]) => {
                const property = schema.properties?.[key];
                if (property) {
                    return matchesSchema(entry, property, schemas);
                }
                if (schema.additionalProperties === false) {
                    return false;
                }
                if (typeof schema.additionalProperties === 'object') {
                    return matchesSchema(
                        entry,
                        schema.additionalProperties,
                        schemas,
                    );
                }

                return true;
            });
        }
        default:
            return true;
    }
}

function matchesFormat(value: string, format: string | undefined): boolean {
    if (format === 'date-time') {
        // API also accepts timestamps without an offset as UTC. Never use browser local time.
        const match =
            /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})?$/i.exec(
                value,
            );
        if (!match) {
            return false;
        }
        const [, year, month, day, hour, minute, second] = match.map(Number);
        const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
        const timestamp = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
            ? value
            : `${value}Z`;

        return (
            month >= 1 &&
            month <= 12 &&
            day >= 1 &&
            day <= days &&
            hour < 24 &&
            minute < 60 &&
            second < 60 &&
            Number.isFinite(Date.parse(timestamp))
        );
    }
    if (format === 'email') {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }
    if (format === 'uri') {
        try {
            new URL(value);

            return true;
        } catch {
            return false;
        }
    }

    return true;
}
