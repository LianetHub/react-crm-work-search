import type { StatusEnum } from './generated/dto.ts';
import type { SettingsService } from './settings';

export type Source = 'work' | 'robotaua';
export type Status = StatusEnum;
export type Role = 'client' | 'admin';
export type Result<T> =
    | { kind: 'ok'; data: T; status?: number; requestId?: string }
    | { kind: 'unavailable'; capability: string; reason: string }
    | {
          kind: 'error';
          code: 'http' | 'network' | 'contract' | 'validation';
          message: string;
          status?: number;
          fields?: Readonly<Record<string, string>>;
          requestId?: string;
          details?: unknown;
      };
export type Task<T> = Promise<Result<T>>;
export interface PageQuery {
    page: number;
    pageSize: number;
}
export interface Page<T> {
    items: T[];
    count: number;
    page: number;
    pageSize: number;
    totalPages: number;
    itemsOnPage?: number;
    next?: string | null;
    previous?: string | null;
}
export interface Profile {
    id: string;
    username: string;
    displayName: string;
    role: Role;
}
export interface Candidate {
    id: number;
    source: Source | 'manual';
    externalId: string;
    fullName: string | null;
    jobTitle: string | null;
    age: number | null;
    photoUrl: string | null;
    phone: string | null;
    city: string | null;
    workLocations: string | null;
    experience: string | null;
    education: string | null;
    createdAt: string;
    filledAt: string | null;
    bumpedAt: string | null;
    claimedAt: string | null;
    acceptedAt: string | null;
    visibleAt?: string;
    isTrash: boolean;
    originalUrl?: string | null;
}
export interface CandidateQuery extends PageQuery {
    sources?: readonly Source[];
    statuses?: readonly Status[];
    city?: string;
    q?: string;
    startAt?: string;
    endAt?: string;
    hasNote?: boolean;
    ordering?: 'newest' | 'oldest';
}
export interface CityOption {
    code: string;
    label: string;
    residenceCity: string;
}
export interface SourceCount {
    source: Source;
    count: number;
    cities: { city: string | null; count: number }[];
}
export interface NewCounts {
    asOf: string;
    sources: SourceCount[];
}
export interface Notification {
    id: string;
    kind: 'candidates' | 'subscription' | 'callback';
    title: string;
    body: string;
    createdAt: string;
    read: boolean;
    source: Source;
    city?: string;
    candidateId?: number;
    ownerId?: string;
    dueAt?: string;
}
export interface CallbackReminderInput {
    candidateId: number;
    dueAt: string;
}
export interface Subscription {
    source: Source;
    state: 'active' | 'expiring' | 'expired' | 'none';
    endsAt: string | null;
    hasHistory: boolean | null;
}
export interface ModerationQuery extends PageQuery {
    accepted?: boolean;
    filled?: boolean;
    isTrash?: boolean;
    source?: Source;
    skipped?: boolean;
}
export interface ReviewQuery {
    source: Source | 'all';
    status: 'pending' | 'skipped';
}
export interface ModerationReview {
    candidate: Candidate;
    revision: number;
    skipped: boolean;
    position: number | null;
    total: number;
    nextId: number | null;
    duplicate:
        | { kind: 'unknown' }
        | { kind: 'none' }
        | { kind: 'exact'; candidateId: number; automatic: boolean };
    lastAction: { actor: string; occurredAt: string; event: string } | null;
}
export interface PurgeScope {
    sources: readonly Source[];
}
export interface PurgePreview {
    sources: Source[];
    count: number;
    token: string;
}
export interface PurgeInput extends PurgeScope {
    confirmationToken: string;
}
export interface QueueSummary {
    pending?: number;
    skipped?: number;
    approvedToday?: number;
}
export interface ResumeInput {
    source: Source | 'manual';
    fullName: string;
    jobTitle: string;
    phone: string;
    age?: number | null;
    city?: string | null;
    workLocations?: string | null;
    experience?: string | null;
    education?: string | null;
}
export interface ImportInput {
    phone: string;
    source: Source;
    externalId: string;
}
export interface ImportOutcome {
    kind: 'created' | 'existing';
    candidate: Candidate;
}
export interface SourceSettings {
    externalId: string;
    ageFrom: number | null;
    ageTo: number | null;
    enabled: boolean;
}
export interface City {
    id: number;
    name: string;
    sources: Record<Source, SourceSettings & { processedAt: string | null }>;
}
export interface CatalogCityOption {
    key: string;
    name: string;
    sources: Partial<Record<Source, string>>;
}
export interface CityInput {
    name: string;
    catalogKey?: string;
    sources?: Partial<Record<Source, Partial<SourceSettings>>>;
}
export type CityPatch = Partial<CityInput>;
export interface Account extends Profile {
    createdAt: string;
    lastActiveAt: string | null;
}
export interface AccountSummary {
    users: number;
    administrators: number;
    activeToday: number;
}
export interface AccountInput {
    displayName: string;
    username: string;
    password: string;
    role: Role;
}
export interface AccountQuery extends PageQuery {
    role?: Role;
    q?: string;
}
export interface StatisticsQuery {
    source: Source | 'all';
    startAt: string;
    endAt: string;
}
export interface Statistics {
    source: Source | 'all';
    startAt: string;
    endAt: string;
    manual: number;
    automatic: number;
    pending: number;
    total: number;
}
export interface AuditQuery extends PageQuery {
    startAt?: string;
    endAt?: string;
    event?: string;
    objectType?: string;
    objectId?: number;
    userId?: number;
    username?: string;
    requestId?: string;
}
export interface AuditEntry {
    id: number;
    occurredAt: string;
    user: { id: number; username: string } | null;
    event: string;
    objectType: string;
    objectId: number | null;
    requestId: string;
    body: unknown;
    objectLabel?: string;
    target?: { kind: 'resume'; id: number };
}

export interface Services {
    settings: SettingsService;
    auth: {
        login(username: string, password: string): Task<Profile>;
        restore(): Task<Profile | null>;
        profile(): Task<Profile>;
        logout(): Task<void>;
    };
    candidates: {
        list(query: CandidateQuery): Task<Page<Candidate>>;
        detail(id: number): Task<Candidate>;
        status(id: number): Task<Status | null>;
        setStatus(id: number, status: Status | null): Task<Status | null>;
        note(id: number): Task<string>;
        setNote(id: number, text: string): Task<string>;
        cityOptions(): Task<CityOption[]>;
        statusCounts(query: CandidateQuery): Task<Record<Status, number>>;
    };
    notifications: {
        counts(): Task<NewCounts>;
        acknowledge(source: Source, asOf: string): Task<void>;
        list(): Task<Notification[]>;
        markRead(id: string): Task<void>;
        scheduleCallback(input: CallbackReminderInput): Task<Notification>;
    };
    subscriptions: { list(): Task<Subscription[]> };
    moderation: {
        list(query: ModerationQuery): Task<Page<Candidate>>;
        summary(query: {
            source?: Source;
            startAt: string;
            endAt: string;
        }): Task<QueueSummary>;
        detail(id: number): Task<Candidate>;
        review(id: number, query: ReviewQuery): Task<ModerationReview>;
        approve(id: number, phone: string, revision: number): Task<Candidate>;
        reject(id: number, revision: number, comment?: string): Task<void>;
        skip(id: number, revision: number): Task<void>;
        previewPurge(input: PurgeScope): Task<PurgePreview>;
        purge(input: PurgeInput): Task<{ deleted: number }>;
    };
    import: {
        importResume(input: ImportInput): Task<ImportOutcome>;
        createManual(input: ResumeInput): Task<Candidate>;
    };
    cities: {
        search(query: string): Task<CatalogCityOption[]>;
        list(query: PageQuery): Task<Page<City>>;
        detail(id: number): Task<City>;
        create(input: CityInput): Task<City>;
        update(id: number, input: CityPatch): Task<City>;
        remove(id: number): Task<void>;
    };
    accounts: {
        summary(): Task<AccountSummary>;
        list(query: AccountQuery): Task<Page<Account>>;
        create(input: AccountInput): Task<Account>;
    };
    statistics: { read(query: StatisticsQuery): Task<Statistics> };
    audit: {
        list(query: AuditQuery): Task<Page<AuditEntry>>;
    };
}

export const ok = <T>(data: T): Result<T> => ({ kind: 'ok', data });
export const unavailable = (
    capability: string,
    reason: string,
): Result<never> => ({
    kind: 'unavailable',
    capability,
    reason,
});
