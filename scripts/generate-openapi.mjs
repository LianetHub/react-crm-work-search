import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import { format } from 'prettier';
import { applyContractOverrides } from './contracts/overrides.mjs';
import { parserPaths, parserSchemas } from './contracts/parsers.mjs';

const root = new URL('../', import.meta.url);
const source = await fs.readFile(
    new URL('scripts/contracts/openapi.json', root),
    'utf8',
);
const spec = applyContractOverrides(JSON.parse(source.replace(/^\uFEFF/, '')));
for (const path of Object.keys(parserPaths)) {
    if (path in spec.paths) {
        throw new Error('Reconcile published parser contract: ' + path);
    }
}
Object.assign(spec.paths, parserPaths);
Object.assign(spec.components.schemas, parserSchemas);
const hash = crypto
    .createHash('sha256')
    .update(source)
    .update(JSON.stringify({ parserPaths, parserSchemas }))
    .digest('hex');
const catalog = spec.components.schemas;
const methods = ['get', 'post', 'patch', 'put', 'delete', 'head', 'options'];

function verifyReferences(value) {
    if (!value || typeof value !== 'object') return;
    if (value.$ref) {
        const target =
            value.$ref.startsWith('#/') &&
            value.$ref
                .slice(2)
                .split('/')
                .reduce(
                    (node, key) =>
                        node?.[key.replaceAll('~1', '/').replaceAll('~0', '~')],
                    spec,
                );
        if (!target)
            throw new Error(`Unresolved schema reference: ${value.$ref}`);
    }
    Object.values(value).forEach(verifyReferences);
}
verifyReferences(spec);

function project(schema, direction) {
    if (!schema || typeof schema !== 'object') return schema;
    const result = { ...schema };
    if (result.$ref) result.$ref += direction === 'request' ? 'Request' : '';
    for (const key of ['allOf', 'oneOf', 'anyOf']) {
        if (result[key])
            result[key] = result[key].map((entry) => project(entry, direction));
    }
    if (result.items) result.items = project(result.items, direction);
    if (result.properties) {
        result.properties = Object.fromEntries(
            Object.entries(result.properties)
                .filter(
                    ([, property]) =>
                        !(direction === 'request'
                            ? property.readOnly
                            : property.writeOnly),
                )
                .map(([key, property]) => [key, project(property, direction)]),
        );
        result.required = (result.required ?? []).filter(
            (key) => key in result.properties,
        );
        if (
            direction === 'request' &&
            result.additionalProperties === undefined
        ) {
            result.additionalProperties = false;
        }
    }
    if (typeof result.additionalProperties === 'object')
        result.additionalProperties = project(
            result.additionalProperties,
            direction,
        );
    return result;
}

function typeName(schema) {
    if (!schema) return 'undefined';
    let type;
    if (schema.$ref) type = schema.$ref.split('/').at(-1);
    else if (schema.format === 'binary') type = 'File';
    else if (schema.enum)
        type = schema.enum.map((value) => JSON.stringify(value)).join(' | ');
    else if (schema.allOf)
        type = schema.allOf.map((s) => `(${typeName(s)})`).join(' & ');
    else if (schema.oneOf || schema.anyOf)
        type = (schema.oneOf || schema.anyOf).map(typeName).join(' | ');
    else if (schema.type === 'array')
        type = `Array<${typeName(schema.items ?? {})}>`;
    else if (schema.type === 'object' || schema.properties) {
        const properties = Object.entries(schema.properties ?? {}).map(
            ([key, value]) => {
                const description = [
                    value.description,
                    value.format && `Format: ${value.format}`,
                ]
                    .filter(Boolean)
                    .join(' ')
                    .replaceAll('*/', '* /');
                return `${description ? `/** ${description} */\n` : ''}${JSON.stringify(key)}${schema.required?.includes(key) ? '' : '?'}: ${typeName(value)};`;
            },
        );
        if (schema.additionalProperties)
            properties.push(
                `[key: string]: ${schema.additionalProperties === true ? 'unknown' : typeName(schema.additionalProperties)};`,
            );
        type = properties.length
            ? `{ ${properties.join('\n')} }`
            : 'Record<string, unknown>';
    } else
        type =
            {
                string: 'string',
                integer: 'number',
                number: 'number',
                boolean: 'boolean',
                null: 'null',
            }[schema.type] ?? 'unknown';
    return schema.nullable ? `(${type}) | null` : type;
}

const schemas = {};
for (const [name, schema] of Object.entries(catalog)) {
    schemas[name] = project(schema, 'response');
    schemas[`${name}Request`] = project(schema, 'request');
}
function responseType(status, schema) {
    if (schema) {
        return typeName(schema);
    }
    if (status === '204') {
        return 'undefined';
    }
    return 'unknown';
}

const operationSchemas = {};
const operationTypes = [];
for (const [path, item] of Object.entries(spec.paths)) {
    for (const method of methods) {
        const operation = item[method];
        if (!operation) continue;
        const parameters = [
            ...(item.parameters ?? []),
            ...(operation.parameters ?? []),
        ];
        const params = (location) => ({
            type: 'object',
            additionalProperties: false,
            properties: Object.fromEntries(
                parameters
                    .filter((p) => p.in === location)
                    .map((p) => [p.name, project(p.schema, 'request')]),
            ),
            required: parameters
                .filter((p) => p.in === location && p.required)
                .map((p) => p.name),
        });
        const body = project(
            operation.requestBody?.content?.['application/json']?.schema,
            'request',
        );
        const responses = Object.fromEntries(
            Object.entries(operation.responses).map(([status, response]) => [
                status,
                project(
                    response.content?.['application/json']?.schema,
                    'response',
                ) ?? null,
            ]),
        );
        operationSchemas[operation.operationId] = {
            method: method.toUpperCase(),
            path,
            query: params('query'),
            pathParams: params('path'),
            body: body ?? null,
            bodyRequired: operation.requestBody?.required ?? false,
            responses,
        };
        const inputParts = [];
        for (const location of ['query', 'path']) {
            const schema = params(location);
            if (Object.keys(schema.properties).length)
                inputParts.push(
                    `${location}${schema.required.length ? '' : '?'}: ${typeName(schema)}`,
                );
        }
        if (body)
            inputParts.push(
                `body${operation.requestBody.required ? '' : '?'}: ${typeName(body)}`,
            );
        const responseTypes = Object.entries(responses)
            .map(
                ([status, schema]) =>
                    `${JSON.stringify(status)}: ${responseType(status, schema)}`,
            )
            .join(';');
        const success =
            Object.entries(responses)
                .filter(([status]) => /^2\d\d$/.test(status))
                .map(([status, schema]) => responseType(status, schema))
                .join(' | ') || 'never';
        operationTypes.push(
            `${operation.operationId}: { input: ${inputParts.length ? `{${inputParts.join(';')}}` : 'Record<string, never>'}; response: ${success}; responses: {${responseTypes}} };`,
        );
    }
}
const header = `// Generated from scripts/contracts/openapi.json and parsers.mjs; do not edit.\n// SHA256: ${hash}\n`;
const outputs = {
    'src/shared/api/generated/dto.ts':
        header +
        Object.entries(schemas)
            .map(
                ([name, schema]) =>
                    `export type ${name} = ${typeName(schema)};`,
            )
            .join('\n') +
        `\nexport interface Operations {\n${operationTypes.join('\n')}\n}\n`,
    'src/shared/api/generated/schemas.ts':
        header +
        `import type { Schema, OperationSchema } from '../schema';\nexport const schemas: Record<string, Schema> = ${JSON.stringify(schemas)};\nexport const operations: Record<string, OperationSchema> = ${JSON.stringify(operationSchemas)};`,
};
for (const [path, content] of Object.entries(outputs)) {
    const output = await format(content, {
        parser: 'typescript',
        singleQuote: true,
        printWidth: 80,
    });
    const target = new URL(path, root);
    if (process.argv.includes('--check')) {
        if (
            (await fs.readFile(target, 'utf8')).replaceAll('\r\n', '\n') !==
            output
        )
            throw new Error(`Stale generated file: ${path}`);
    } else await fs.writeFile(target, output);
}
console.log(
    `OpenAPI: ${Object.keys(spec.paths).length} paths, ${operationTypes.length} operations; DTOs ${process.argv.includes('--check') ? 'match' : 'written'}`,
);
