// Backend handoff, 19.12.2026. Remove this supplement once the public schema includes these paths.
const id = { type: 'integer', minimum: 1 };
const count = { type: 'integer', minimum: 0 };
const string = { type: 'string', minLength: 1 };
const instant = { type: 'string', format: 'date-time' };
const nullable = (schema) => ({ ...schema, nullable: true });
const choices = (...values) => ({ type: 'string', enum: values });
const source = choices('work_ua', 'robota_ua');
const parser_type = choices('city', 'resume');
const category = choices(
    'timeout',
    'http_error',
    'page_load_failed',
    'network_error',
    'graphql_error',
    'account_auth_error',
    'invalid_login_response',
);
const object = (properties, required = Object.keys(properties)) => ({
    type: 'object',
    properties,
    required,
});
const array = (items) => ({ type: 'array', items });
const ref = (name) => ({ $ref: '#/components/schemas/' + name });
const counts = { type: 'object', additionalProperties: count };
const group = { count, by_category: counts, by_parser_type: counts };
const optionalLabel = nullable({ type: 'string' });
const city = object(
    {
        ...group,
        city_id: nullable(id),
        city_name: optionalLabel,
        source_city: optionalLabel,
        id: nullable(id),
        name: optionalLabel,
    },
    ['count'],
);
const account = object(
    {
        ...group,
        account_id: nullable(id),
        account_username: optionalLabel,
        id: nullable(id),
        username: optionalLabel,
    },
    ['count'],
);
const errors = object({
    count,
    by_category: counts,
    sources: array(
        object(
            {
                ...group,
                source,
                cities: array(city),
                accounts: array(account),
            },
            ['source', 'by_parser_type', 'cities', 'accounts'],
        ),
    ),
});
const instance = object({
    id,
    pid: id,
    source,
    parser_type,
    started_at: instant,
    last_heartbeat_at: nullable(instant),
    status: choices(
        'starting',
        'running',
        'unresponsive',
        'stopped',
        'unknown',
    ),
});
const credentials = {
    username: string,
    password: { ...string, writeOnly: true },
};
const page = (items) =>
    object({
        count,
        current_page: id,
        page_size: id,
        total_pages: count,
        items_on_page: count,
        results: array(items),
    });
const filters = {
    source: choices('all', ...source.enum),
    city_id: id,
    start_at: instant,
    end_at: instant,
};
const paging = { page: id, page_size: { ...id, maximum: 100, default: 9 } };
const json = (schema) => ({ content: { 'application/json': { schema } } });

function operation(
    operationId,
    response,
    { query = {}, path, body, status = 200, failures = [] } = {},
) {
    const parameters = Object.entries(query).map(([name, schema]) => ({
        name,
        in: 'query',
        schema,
    }));
    if (path) {
        parameters.push({ name: path, in: 'path', required: true, schema: id });
    }
    return {
        operationId,
        parameters,
        ...(body && { requestBody: { required: true, ...json(body) } }),
        responses: {
            [status]: response ? json(response) : {},
            ...Object.fromEntries(
                [400, 401, 403, ...failures].map((code) => [code, {}]),
            ),
        },
    };
}

export const parserSchemas = {
    ParserInstance: instance,
    ParserErrorStatistics: errors,
    RobotaAccount: object({
        id,
        username: string,
        authorized_at: nullable(instant),
    }),
};
const robotaAccount = ref('RobotaAccount');
const accountPath = { path: 'account_id', failures: [404] };
export const parserPaths = {
    '/api/v1/admin/resumes/processing-statistics/': {
        get: operation(
            'admin_resumes_processing_statistics_retrieve',
            object({
                resume_count: count,
                average_seconds: nullable({ type: 'number', minimum: 0 }),
            }),
            { query: filters },
        ),
    },
    '/api/v1/admin/parsers/error-statistics/': {
        get: operation(
            'admin_parsers_error_statistics_retrieve',
            ref('ParserErrorStatistics'),
            {
                query: {
                    ...filters,
                    parser_type,
                    category,
                    account_id: id,
                    account_username: string,
                },
                failures: [503],
            },
        ),
    },
    '/api/v1/admin/parsers/instances/': {
        get: operation(
            'admin_parsers_instances_list',
            page(ref('ParserInstance')),
            { query: paging, failures: [404] },
        ),
        post: operation(
            'admin_parsers_instances_create',
            object({ id, pid: id }),
            {
                status: 201,
                body: object({ source, parser_type }),
                failures: [503],
            },
        ),
    },
    '/api/v1/admin/parsers/instances/{id}/': {
        delete: operation('admin_parsers_instances_destroy', null, {
            path: 'id',
            status: 204,
            failures: [404, 409, 503],
        }),
    },
    '/api/v1/admin/parsers/robota-accounts/': {
        get: operation(
            'admin_parsers_robota_accounts_list',
            page(robotaAccount),
            { query: paging, failures: [404] },
        ),
        post: operation('admin_parsers_robota_accounts_create', robotaAccount, {
            status: 201,
            body: object(credentials),
        }),
    },
    '/api/v1/admin/parsers/robota-accounts/{account_id}/': {
        get: operation(
            'admin_parsers_robota_accounts_retrieve',
            robotaAccount,
            accountPath,
        ),
        patch: operation(
            'admin_parsers_robota_accounts_partial_update',
            robotaAccount,
            { ...accountPath, body: object(credentials, []) },
        ),
        delete: operation('admin_parsers_robota_accounts_destroy', null, {
            ...accountPath,
            status: 204,
        }),
    },
};
