import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const redocUrl = new URL('docs/api/redoc.html', root);
if (!fs.existsSync(redocUrl)) {
  throw new Error(
    'Provide the local docs/api/redoc.html contract before generating or checking DTOs. docs/ is intentionally not tracked.',
  );
}

const source = fs.readFileSync(redocUrl, 'utf8');
const marker = 'const __redoc_definition = ';
const start = source.lastIndexOf(marker);
if (start < 0) throw new Error('ReDoc definition not found');

const jsonStart = start + marker.length;
const spec = JSON.parse(
  source.slice(jsonStart, source.indexOf(';\n', jsonStart)),
);
const methods = ['get', 'post', 'patch', 'put', 'delete', 'head', 'options'];
const operations = Object.values(spec.paths).flatMap((pathItem) =>
  methods.filter((method) => pathItem[method]),
);

if (Object.keys(spec.paths).length !== 18 || operations.length !== 23) {
  throw new Error('Contract changed: review extraction');
}

function visit(value) {
  if (!value || typeof value !== 'object') return;
  if ('$ref' in value) {
    if (!value.$ref.startsWith('#/'))
      throw new Error('Unexpected external ref');
    const target = value.$ref
      .slice(2)
      .split('/')
      .reduce(
        (node, key) => node?.[key.replace(/~1/g, '/').replace(/~0/g, '~')],
        spec,
      );
    if (!target) throw new Error('Missing ref: ' + value.$ref);
  }
  Object.values(value).forEach(visit);
}

visit(spec);

const metadata = {
  source: 'redoc.html',
  capturedOn: '2026-12-04',
  sha256: crypto.createHash('sha256').update(source).digest('hex'),
  paths: 18,
  operations: 23,
  generator: 'scripts/extract-openapi.mjs',
};

function typeName(schema, indent = 0) {
  const pad = '  '.repeat(indent);
  const next = '  '.repeat(indent + 1);
  let body;

  if (schema.$ref) {
    body = schema.$ref.split('/').at(-1);
  } else if (schema.enum) {
    body = schema.enum.map((value) => JSON.stringify(value)).join(' | ');
  } else if (schema.allOf) {
    body = schema.allOf.map((entry) => typeName(entry, indent)).join(' & ');
  } else if (schema.oneOf || schema.anyOf) {
    body = (schema.oneOf || schema.anyOf)
      .map((entry) => typeName(entry, indent))
      .join(' | ');
  } else if (schema.type === 'array') {
    body = `Array<${typeName(schema.items || {}, indent)}>`;
  } else if (schema.type === 'object' || schema.properties) {
    const entries = Object.entries(schema.properties || {});
    if (entries.length === 0 && !schema.additionalProperties) {
      body = 'Record<string, unknown>';
    } else {
      const lines = entries.map(([key, value]) => {
        const optional = schema.required?.includes(key) ? '' : '?';
        return `${next}${JSON.stringify(key)}${optional}: ${typeName(value, indent + 1)};`;
      });
      if (schema.additionalProperties) {
        const extra =
          schema.additionalProperties === true
            ? 'unknown'
            : typeName(schema.additionalProperties, indent + 1);
        lines.push(`${next}[key: string]: ${extra};`);
      }
      body = `{\n${lines.join('\n')}\n${pad}}`;
    }
  } else {
    body =
      {
        integer: 'number',
        number: 'number',
        string: 'string',
        boolean: 'boolean',
      }[schema.type] || 'unknown';
  }

  return schema.nullable ? `${body} | null` : body;
}

function compact(schema) {
  const out = {};
  for (const key of [
    '$ref',
    'type',
    'nullable',
    'enum',
    'required',
    'minimum',
    'maximum',
    'minLength',
    'maxLength',
    'pattern',
  ]) {
    if (key in schema) out[key] = schema[key];
  }
  for (const key of ['allOf', 'oneOf', 'anyOf']) {
    if (schema[key]) out[key] = schema[key].map(compact);
  }
  if (schema.items) out.items = compact(schema.items);
  if (schema.properties) {
    out.properties = Object.fromEntries(
      Object.entries(schema.properties).map(([key, value]) => [
        key,
        compact(value),
      ]),
    );
  }
  if ('additionalProperties' in schema) {
    out.additionalProperties =
      typeof schema.additionalProperties === 'object'
        ? compact(schema.additionalProperties)
        : schema.additionalProperties;
  }
  return out;
}

function formatSchemaValue(value, indent = 0) {
  const pad = '  '.repeat(indent);
  const next = '  '.repeat(indent + 1);
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return `[\n${value.map((entry) => `${next}${formatSchemaValue(entry, indent + 1)},`).join('\n')}\n${pad}]`;
  }
  if (value && typeof value === 'object') {
    const entries = Object.entries(value);
    if (entries.length === 0) return '{}';
    return `{\n${entries
      .map(
        ([key, entry]) =>
          `${next}${/^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)}: ${formatSchemaValue(entry, indent + 1)},`,
      )
      .join('\n')}\n${pad}}`;
  }
  return JSON.stringify(value);
}

const dtoPath = 'src/shared/api/generated/dto.ts';
const schemasPath = 'src/shared/api/generated/schemas.ts';

const dto = [
  '// Generated from docs/api/redoc.html; do not edit.',
  `// SHA256: ${metadata.sha256}`,
  ...Object.entries(spec.components.schemas).map(
    ([name, schema]) => `export type ${name} = ${typeName(schema)};`,
  ),
  '',
].join('\n');

const schemasObject = Object.fromEntries(
  Object.entries(spec.components.schemas).map(([key, schema]) => [
    key,
    compact(schema),
  ]),
);

const schemas = [
  '// Generated; see extract-openapi.mjs.',
  'import type { Schema } from "../schema.ts";',
  '',
  `export const schemas: Record<string, Schema> = ${formatSchemaValue(schemasObject)};`,
  '',
].join('\n');

const outputs = {
  'docs/api/openapi.json': JSON.stringify(spec, null, 2) + '\n',
  'docs/api/openapi-source.json': JSON.stringify(metadata, null, 2) + '\n',
  [dtoPath]: dto,
  [schemasPath]: schemas,
};

for (const [file, text] of Object.entries(outputs)) {
  const url = new URL(file, root);
  if (process.argv.includes('--check')) {
    if (fs.readFileSync(url, 'utf8') !== text) {
      throw new Error('Stale generated file: ' + file);
    }
  } else {
    fs.mkdirSync(fileURLToPath(new URL('.', url)), { recursive: true });
    fs.writeFileSync(url, text);
  }
}

console.log(
  'OpenAPI: 18 paths, 23 operations; all refs resolved; generated DTOs ' +
    (process.argv.includes('--check') ? 'match' : 'written'),
);
