export interface Schema {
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
  minLength?: number;
  maxLength?: number;
  pattern?: string;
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
    (schema.oneOf || schema.anyOf) &&
    !(schema.oneOf || schema.anyOf)!.some((s) =>
      matchesSchema(value, s, schemas),
    )
  ) {
    return false;
  }
  switch (schema.type) {
    case 'string':
      return (
        typeof value === 'string' &&
        (schema.minLength === undefined || value.length >= schema.minLength) &&
        (schema.maxLength === undefined || value.length <= schema.maxLength) &&
        (!schema.pattern || new RegExp(schema.pattern).test(value))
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
        value.every((v) => matchesSchema(v, schema.items || {}, schemas))
      );
    case 'object': {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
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
          return matchesSchema(entry, schema.additionalProperties, schemas);
        }
        return true;
      });
    }
    default:
      return true;
  }
}
