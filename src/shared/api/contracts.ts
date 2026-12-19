import type { StatusEnum } from './generated/dto.ts';
import type { ParserService } from './parsers';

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
    canManageAccounts?: boolean;
    canManageParsers?: boolean;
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
    searchCityId: number | null;
    workLocations: string | null;
    experience: string | null;
    education: string | null;
    createdAt: string;
    filledAt: string | null;
    gender: 'male' | 'female' | null;
    duplicates?: Record<
        'externalId' | 'samePhone' | 'otherPhone',
        { id: number; source: Candidate['source'] }[]
    >;
    claimedAt: string | null;
    acceptedAt: string | null;
    visibleAt?: string;
    isTrash: boolean;
    originalUrl?: string | null;
    personal?: {
        comment: string | null;
        status: Status;
        statusChangedAt: string | null;
        callAt: string | null;
        callReminderRead: boolean;
    } | null;
}
export interface CandidateQuery extends PageQuery {
    sources?: readonly Source[];
    statuses?: readonly Status[];
    cityIds?: number[];
    ageFrom?: number;
    ageTo?: number;
    gender?: 'male' | 'female';
    q?: string;
    startAt?: string;
    endAt?: string;
    hasNote?: boolean;
    ordering?: 'newest' | 'oldest';
}
export interface CityOption {
    id: number;
    label: string;
    sources: Source[];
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
    source?: Source;
    city?: string;
    candidateId?: number;
    ownerId?: string;
    dueAt?: string;
}
export interface CallbackReminderInput {
    candidateId: number;
    dueAt: string | null;
}
export interface CallReminder {
    dueAt: string | null;
    read: boolean;
}
export interface Subscription {
    id?: number;
    source: Source;
    state: 'active' | 'expiring' | 'expired' | 'none';
    endsAt: string | null;
    hasHistory: boolean | null;
}
export type ResumePatch = Partial<
    Pick<
        Candidate,
        | 'fullName'
        | 'jobTitle'
        | 'phone'
        | 'age'
        | 'gender'
        | 'city'
        | 'workLocations'
        | 'experience'
        | 'education'
    >
> & { searchCityId?: number; photo?: File | null };
export interface ModerationQuery extends PageQuery {
    /** City counter for the requested source. Never sent to the resumes endpoint. */
    pendingCount?: number;
    cityIds?: number[];
    accepted?: boolean;
    source?: Source;
    skipped?: boolean;
}
export interface ReviewQuery {
    source: Source | 'all';
    status: 'pending' | 'skipped';
}
export interface ModerationReview {
    candidate: Candidate;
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
export interface QueueSummary {
    pending?: number;
    skipped?: number;
    approvedToday?: number;
}
export interface ResumeInput {
    searchCityId: number;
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
    searchCityId: number;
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
    remote: boolean;
}
export interface PendingCity {
    id: number;
    name: string;
    count: number;
}
export interface City {
    id: number;
    isHidden: boolean;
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
    isHidden?: boolean;
    catalogKey?: string;
    sources?: Partial<Record<Source, Partial<SourceSettings>>>;
}
export type CityPatch = Partial<CityInput>;
export interface Account extends Profile {
    telegram?: string;
    createdAt?: string;
    lastActiveAt?: string | null;
    subscriptions?: Subscription[];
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
    superuser?: boolean;
    telegram?: string;
}
export interface AccountQuery extends PageQuery {
    role?: Role;
    adminsPage?: number;
    usersPage?: number;
    q?: string;
}
export interface StatisticsQuery {
    source: Source | 'all';
    startAt: string;
    endAt: string;
}
export interface StatisticsMetrics {
    newCount: number;
    duplicateCount: number;
    manual: number;
    automatic: number;
    pending: number;
    total: number;
}
export interface SourceStatistics extends StatisticsMetrics {
    source: Source;
    cities: (StatisticsMetrics & { id: number; name: string })[];
}
export interface Statistics extends StatisticsQuery, StatisticsMetrics {
    sources: SourceStatistics[];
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

export interface ScheduledCall {
    candidateId: number;
    fullName: string | null;
    jobTitle: string | null;
    city: string | null;
    phone: string | null;
    source: string;
    dueAt: string;
}
export interface Services {
    parsers: ParserService;
    auth: {
        login(username: string, password: string): Task<Profile>;
        restore(): Task<Profile | null>;
        profile(): Task<Profile>;
        logout(): Task<void>;
    };
    candidates: {
        list(query: CandidateQuery): Task<Page<Candidate>>;
        detail(id: number): Task<Candidate>;
        status(id: number): Task<Status>;
        setStatus(id: number, status: Status | null): Task<Status>;
        note(id: number): Task<string>;
        setNote(id: number, text: string): Task<string>;
        statusCounts(query: CandidateQuery): Task<Record<Status, number>>;
    };
    notifications: {
        scheduled(query: PageQuery): Task<Page<ScheduledCall>>;
        upcoming(
            signal?: AbortSignal,
            onProgress?: (calls: ScheduledCall[]) => void,
        ): Task<ScheduledCall[]>;
        counts(): Task<NewCounts>;
        acknowledge(source: Source, asOf: string): Task<void>;
        list(query?: PageQuery): Task<Page<Notification>>;
        markRead(id: string): Task<void>;
        call(id: number): Task<CallReminder>;
        scheduleCallback(input: CallbackReminderInput): Task<CallReminder>;
    };
    subscriptions: { list(): Task<Subscription[]> };
    moderation: {
        list(
            query: ModerationQuery,
            signal?: AbortSignal,
        ): Task<Page<Candidate>>;
        summary(query: {
            source?: Source;
            startAt: string;
            endAt: string;
        }): Task<QueueSummary>;
        detail(id: number): Task<Candidate>;
        approve(
            id: number,
            phone: string,
            gender?: Candidate['gender'],
            photo?: File,
        ): Task<Candidate>;
        edit(id: number, patch: ResumePatch): Task<Candidate>;
        purge(sources: Source[], createdFrom?: string): Task<number>;
        reject(id: number): Task<void>;
        skip(id: number): Task<void>;
    };
    import: {
        importResume(input: ImportInput): Task<ImportOutcome>;
        createManual(input: ResumeInput): Task<Candidate>;
    };
    cities: {
        active(): Task<CityOption[]>;
        search(query: string): Task<CatalogCityOption[]>;
        list(isHidden?: boolean): Task<City[]>;
        pending(source: Source): Task<PendingCity[]>;
        detail(id: number): Task<City>;
        create(input: CityInput): Task<City>;
        update(id: number, input: CityPatch): Task<City>;
    };
    accounts: {
        list(query: AccountQuery): Task<Page<Account>>;
        create(input: AccountInput): Task<Account>;
        detail(id: number): Task<Account>;
        update(
            id: number,
            input: Partial<{ username: string; telegram: string; role: Role }>,
        ): Task<Account>;
        password(id: number, password: string): Task<void>;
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
