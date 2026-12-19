import type { Page, PageQuery, Source, Task } from './contracts';
import type { ParserInstanceStatus as Instance } from './generated/dto';

export type ParserType = Instance['parser_type'];
export type ParserCategory =
    | 'timeout'
    | 'http_error'
    | 'page_load_failed'
    | 'network_error'
    | 'graphql_error'
    | 'account_auth_error'
    | 'invalid_login_response';
export interface ProcessingFilters {
    source?: Source | 'all';
    cityId?: number;
    startAt?: string;
    endAt?: string;
}
export interface ErrorFilters extends ProcessingFilters {
    parserType?: ParserType;
    category?: ParserCategory;
    accountId?: number;
    accountUsername?: string;
}
export interface ProcessingStats {
    resumeCount: number;
    averageSeconds: number | null;
}
export interface ErrorGroup {
    count: number;
    byCategory: Record<string, number>;
    byParserType?: Record<string, number>;
}
export interface ErrorBreakdown extends ErrorGroup {
    id: number | null;
    name: string | null;
}
export interface ErrorStats {
    count: number;
    byCategory: Record<string, number>;
    sources: (ErrorGroup & {
        source: Source;
        cities: ErrorBreakdown[];
        accounts: ErrorBreakdown[];
    })[];
}
export interface ParserSettings {
    source: Source;
    parserType: ParserType;
}
export interface ParserInstance extends ParserSettings {
    id: number;
    pid: number | null;
    status: Instance['status'];
    startedAt: string | null;
    lastHeartbeatAt: string | null;
}
export interface RobotaAccount {
    id: number;
    username: string;
    authorizedAt: string | null;
}
export interface RobotaCredentials {
    username: string;
    password: string;
}
export interface ParserService {
    processing(filters?: ProcessingFilters): Task<ProcessingStats>;
    errors(filters?: ErrorFilters): Task<ErrorStats>;
    instances(query: PageQuery): Task<Page<ParserInstance>>;
    start(settings: ParserSettings): Task<{ id: number; pid: number | null }>;
    stop(id: number): Task<void>;
    accounts(query: PageQuery): Task<Page<RobotaAccount>>;
    accountOptions(): Task<Pick<RobotaAccount, 'id' | 'username'>[]>;
    account(id: number): Task<RobotaAccount>;
    createAccount(input: RobotaCredentials): Task<RobotaAccount>;
    updateAccount(
        id: number,
        input: Partial<RobotaCredentials>,
    ): Task<RobotaAccount>;
    deleteAccount(id: number): Task<void>;
}
