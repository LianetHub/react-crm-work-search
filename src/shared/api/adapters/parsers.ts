import type {
    ParserService,
    ProcessingFilters,
    ErrorStats,
    RobotaAccount,
} from '../parsers';
import type {
    ParserErrorStatistics,
    RobotaAccount as AccountDto,
} from '../generated/dto';
import type { WireClient } from '../wire';
import { map, page, knownSource } from '../mappers';
import { apiSource } from '../query';
import { readPages } from './read-pages';

function utc(value: string) {
    return /(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value : value + 'Z';
}

function parameters({ source, cityId, startAt, endAt }: ProcessingFilters) {
    if (startAt !== undefined || endAt !== undefined) {
        if (
            !startAt ||
            !endAt ||
            !(Date.parse(utc(startAt)) < Date.parse(utc(endAt)))
        ) {
            return null;
        }
    }

    return {
        source: source && source !== 'all' ? apiSource(source) : source,
        city_id: cityId,
        start_at: startAt,
        end_at: endAt,
    } as const;
}
const invalidPeriod = {
    kind: 'error',
    code: 'validation',
    message: 'Укажите обе границы периода. Начало должно быть раньше конца.',
} as const;

function account(data: AccountDto): RobotaAccount {
    return {
        id: data.id,
        username: data.username,
        authorizedAt: data.authorized_at,
    };
}

function errorStats(data: ParserErrorStatistics): ErrorStats {
    return {
        count: data.count,
        byCategory: data.by_category,
        sources: data.sources.map((row) => ({
            source: knownSource(row.source),
            count:
                row.count ??
                Object.values(row.by_parser_type).reduce(
                    (sum, n) => sum + n,
                    0,
                ),
            byParserType: row.by_parser_type,
            byCategory: row.by_category,
            cities: row.cities.map((city) => ({
                id: city.city_id ?? city.id ?? null,
                name: city.city_name || city.name || city.source_city || null,
                count: city.count,
                byCategory: city.by_category,
                byParserType: city.by_parser_type,
            })),
            accounts: row.accounts.map((item) => ({
                id: item.account_id ?? item.id ?? null,
                name: item.account_username || item.username || null,
                count: item.count,
                byCategory: item.by_category,
                byParserType: item.by_parser_type,
            })),
        })),
    };
}

export function createParserService(wire: WireClient): ParserService {
    const listAccounts = (page: number, page_size: number) =>
        wire('admin_parsers_robota_accounts_list', {
            query: { page, page_size },
        });
    return {
        processing: async (filters = {}) => {
            const query = parameters(filters);
            if (!query) {
                return invalidPeriod;
            }
            return map(
                await wire('admin_resumes_processing_statistics_retrieve', {
                    query,
                }),
                (data) => ({
                    resumeCount: data.resume_count,
                    averageSeconds: data.average_seconds,
                }),
            );
        },
        errors: async (filters = {}) => {
            const query = parameters(filters);
            if (!query) {
                return invalidPeriod;
            }
            return map(
                await wire('admin_parsers_error_statistics_retrieve', {
                    query: {
                        ...query,
                        parser_type: filters.parserType,
                        category: filters.category,
                        account_id: filters.accountId,
                        account_username:
                            filters.accountUsername?.trim() || undefined,
                    },
                }),
                errorStats,
            );
        },
        instances: async (q) =>
            map(
                await wire('admin_parsers_instances_list', {
                    query: { page: q.page, page_size: q.pageSize },
                }),
                (data) =>
                    page(data, (item) => ({
                        id: item.id,
                        pid: item.pid,
                        source: knownSource(item.source),
                        parserType: item.parser_type,
                        startedAt: item.started_at,
                        lastHeartbeatAt: item.last_heartbeat_at,
                        status: item.status,
                    })),
            ),
        start: ({ source, parserType }) =>
            wire('admin_parsers_instances_create', {
                body: { source: apiSource(source), parser_type: parserType },
            }),
        stop: (id) => wire('admin_parsers_instances_destroy', { path: { id } }),
        accounts: async (q) =>
            map(await listAccounts(q.page, q.pageSize), (data) =>
                page(data, account),
            ),
        accountOptions: () =>
            readPages<AccountDto, Pick<RobotaAccount, 'id' | 'username'>>(
                (current) => listAccounts(current, 100),
                ({ id, username }) => ({ id, username }),
            ),
        account: async (id) =>
            map(
                await wire('admin_parsers_robota_accounts_retrieve', {
                    path: { account_id: id },
                }),
                account,
            ),
        createAccount: async (body) =>
            map(
                await wire('admin_parsers_robota_accounts_create', { body }),
                account,
            ),
        updateAccount: async (id, input) => {
            const body = {
                username: input.username,
                password: input.password || undefined,
            };
            if (body.username === undefined && body.password === undefined) {
                return {
                    kind: 'error',
                    code: 'validation',
                    message: 'Нет изменений для сохранения.',
                };
            }
            return map(
                await wire('admin_parsers_robota_accounts_partial_update', {
                    path: { account_id: id },
                    body,
                }),
                account,
            );
        },
        deleteAccount: (id) =>
            wire('admin_parsers_robota_accounts_destroy', {
                path: { account_id: id },
            }),
    };
}
