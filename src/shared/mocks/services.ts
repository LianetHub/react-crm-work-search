import {
  ok,
  unavailable,
  type ImportPreview,
  type ImportOutcome,
  type ImportCandidate,
  type AuditEntry,
  type Candidate,
  type CandidateQuery,
  type Notification,
  type Page,
  type PageQuery,
  type Profile,
  type Result,
  type Services,
  type Status,
  type Subscription,
  type Source,
} from '../api/contracts';
import { sourceAccess, subscriptionTiming } from '@/entities/subscription';
import { normalizedPhone } from '../lib/phone';
import { parseResumeLink } from '../lib/resume-link';
import { citySettingsErrors } from '@/entities/city-settings';
import { canonicalEvent } from '../api/activity';
import { createMockSettings } from './settings';
import { demoPassword, matchesDemoPassword } from './demo-password';
import { DEMO_CITY_CATALOG } from './city-catalog';
import { CITY_OPTIONS, FIXED_NOW, seed, STATUSES } from './seed';

export type Scenario =
  | 'success'
  | 'loading'
  | 'empty'
  | 'error'
  | 'conflict'
  | 'offline'
  | 'forbidden';
export type Operation = {
  [K in keyof Services]: `${K}.${keyof Services[K] & string}`;
}[keyof Services];
const failure = (status: number, message: string): Result<never> => ({
  kind: 'error',
  code: 'http',
  status,
  message,
});
function paginate<T>(items: T[], query: PageQuery): Result<Page<T>> {
  if (
    !Number.isInteger(query.page) ||
    !Number.isInteger(query.pageSize) ||
    query.page < 1 ||
    query.pageSize < 1 ||
    query.pageSize > 100
  ) {
    return failure(400, 'Некорректная страница');
  }
  return ok({
    items: items.slice(
      (query.page - 1) * query.pageSize,
      query.page * query.pageSize,
    ),
    count: items.length,
    page: query.page,
    pageSize: query.pageSize,
    totalPages: Math.ceil(items.length / query.pageSize),
  });
}

type DemoStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
interface Arrival {
  source: Source;
  city: string;
  visibleAt: string;
}
export function createMockServices(
  storage?: DemoStorage,
  options: { auditHistory?: boolean } = {},
) {
  let data = seed();
  let clock = FIXED_NOW;
  const createdAccountIds = new Set<string>(),
    accountCredentials = new Map<string, { salt: string; hash: string }>();
  const activeAccounts = new Set(
    data.accounts.filter((a) => a.lastActiveAt).map((a) => a.id),
  );
  const subscriptionsForUser = () =>
    user?.role === 'client' && createdAccountIds.has(user.id)
      ? []
      : data.subscriptions;
  // Seed IDs are an explicit synthetic delivery ledger, not inferred from resume publication dates.
  const delivered = new Set(
    data.candidates
      .filter((c) =>
        data.subscriptions.some(
          (s) =>
            s.source === c.source &&
            (s.hasHistory || sourceAccess(s, clock) === 'active'),
        ),
      )
      .map((c) => c.id),
  );
  const grantActive = () =>
    data.candidates.forEach((c) => {
      if (
        data.subscriptions.some(
          (s) => s.source === c.source && sourceAccess(s, clock) === 'active',
        )
      ) {
        delivered.add(c.id);
      }
    });
  const canReadCandidate = (c: Candidate) =>
    user?.role === 'admin' ||
    subscriptionsForUser().some(
      (s) =>
        s.source === c.source &&
        (sourceAccess(s, clock) === 'active' ||
          (sourceAccess(s, clock) === 'history' && delivered.has(c.id))),
    );
  let user: Profile | null = null;
  let revision = 0;
  const notes = new Map<string, string>();
  const statuses = new Map<string, Status>();
  const skipped = new Set<number>();
  const resumeVersions = new Map<number, number>();
  const lastActions = new Map<
    number,
    { actor: string; occurredAt: string; event: string }
  >();
  const automaticRepeats = new Map<number, number>();
  const versionOf = (id: number) => resumeVersions.get(id) ?? 0;
  const decide = (id: number, event: string, body: unknown) => {
    resumeVersions.set(id, versionOf(id) + 1);
    lastActions.set(id, { actor: user!.displayName, occurredAt: clock, event });
    record(event, id, body);
  };
  const actionable = (id: number, expected: number) =>
    data.queue.find(
      (c) =>
        c.id === id &&
        !c.acceptedAt &&
        !c.isTrash &&
        versionOf(id) === expected,
    );
  const sameResume = (a: Candidate, b: Candidate) =>
    a.source !== 'manual' &&
    a.source === b.source &&
    Boolean(a.externalId) &&
    a.externalId === b.externalId &&
    a.id !== b.id;
  const purgePreviews = new Map<
    string,
    { actor: string; sources: Source[]; ids: number[] }
  >();
  let previewSerial = 0;
  let approvedInScenario: Source[] = [];
  let importSerial = 0;
  const importPreviews = new Map<
    string,
    { actor: string; candidate: ImportCandidate }
  >();
  const importFixtures = new Map<string, ImportCandidate>();
  const resetImportFixtures = () => {
    importFixtures.clear();
    for (const source of ['work', 'robotaua'] as const) {
      importFixtures.set(source + ':1234567', {
        source,
        externalId: '1234567',
        fullName: 'Анна Коваленко',
        jobTitle: 'Менеджер по продажам',
        age: 28,
        photoUrl: '/design/candidates/anna.png',
        phone: null,
        city: 'Днепр',
        workLocations: null,
        education: null,
        experience:
          '4 года опыта в B2C и B2B, сопровождение сделок и работа с CRM.',
        filledAt: FIXED_NOW,
        bumpedAt: null,
        originalUrl:
          source === 'work'
            ? 'https://www.work.ua/resumes/1234567/'
            : 'https://robota.ua/candidates/1234567',
      });
    }
  };
  resetImportFixtures();
  const existingImport = (source: Source, externalId: string) =>
    [...data.candidates, ...data.queue].find(
      (c) => c.source === source && c.externalId === externalId,
    );
  const auditSeed = (): AuditEntry[] =>
    options.auditHistory
      ? Array.from({ length: 14 }, (_, i) => ({
          id: i + 1,
          occurredAt: new Date(
            Date.parse(FIXED_NOW) - (14 - i) * 60000,
          ).toISOString(),
          user: { id: i % 2 ? 2 : 1, username: i % 2 ? 'admin2' : 'admin' },
          event: [
            'resume.approved',
            'resume.skip',
            'city.updated',
            'resume.imported',
          ][i % 4],
          objectType: i % 4 === 2 ? 'city' : 'resume',
          objectId: i % 4 === 2 ? 1 : i + 1,
          requestId: 'demo-request-' + (i + 1),
          body: { synthetic: true },
        }))
      : [
          {
            id: 1,
            occurredAt: FIXED_NOW,
            user: { id: 1, username: 'admin' },
            event: 'demo.seed',
            objectType: 'demo',
            objectId: null,
            requestId: 'demo-request-1',
            body: { synthetic: true },
          },
        ];
  let auditEntries = auditSeed();
  let auditDelivery: 'not-configured' | 'unknown' | 'delivered' | 'error' =
    'not-configured';
  const auditEmployees = () =>
    data.accounts
      .filter((a) => a.role === 'admin')
      .map((a) => ({
        id:
          a.id === 'demo-admin'
            ? 1
            : a.id === 'demo-admin-2'
              ? 2
              : Number(a.id.replace('demo-account-', '')),
        username: a.username,
        displayName: a.displayName,
      }));
  const record = (
    event: string,
    objectId: number | null,
    body: unknown,
    objectType = 'resume',
  ) => {
    const id = Math.max(0, ...auditEntries.map((e) => e.id)) + 1;
    auditEntries.unshift({
      id,
      occurredAt: clock,
      user: {
        id:
          user!.id === 'demo-admin'
            ? 1
            : user!.id === 'demo-admin-2'
              ? 2
              : user!.id === 'demo-client'
                ? 3
                : Number(user!.id.replace('demo-account-', '')),
        username: user!.username,
      },
      event,
      objectType,
      objectId,
      requestId: `demo-request-${id}`,
      body,
    });
    settings.observe(event);
  };
  const settings = createMockSettings(
    storage,
    () => clock,
    (event) => record(event, null, {}, 'settings'),
  );
  const accountStorageKey = 'crm-demo-accounts-v1';
  let nextAccountId = 4;
  try {
    const saved = JSON.parse(storage?.getItem(accountStorageKey) ?? 'null');
    if (Array.isArray(saved?.records)) {
      for (const row of saved.records) {
        const account = row?.account;
        const credential = row?.credential;
        const invalid =
          !account ||
          typeof account.id !== 'string' ||
          !/^demo-account-[0-9]+$/.test(account.id) ||
          typeof account.username !== 'string' ||
          typeof account.displayName !== 'string' ||
          !['client', 'admin'].includes(account.role) ||
          typeof account.createdAt !== 'string' ||
          !(
            account.lastActiveAt === null ||
            typeof account.lastActiveAt === 'string'
          ) ||
          !credential ||
          typeof credential.salt !== 'string' ||
          !/^([0-9a-f]{32})$/.test(credential.salt) ||
          typeof credential.hash !== 'string' ||
          !/^([0-9a-f]{64})$/.test(credential.hash) ||
          data.accounts.some(
            (entry) =>
              entry.id === account.id || entry.username === account.username,
          );

        if (invalid) {
          continue;
        }

        data.accounts.push({
          id: account.id,
          username: account.username,
          displayName: account.displayName,
          role: account.role,
          createdAt: account.createdAt,
          lastActiveAt: account.lastActiveAt,
        });
        createdAccountIds.add(account.id);
        accountCredentials.set(account.id, {
          salt: credential.salt,
          hash: credential.hash,
        });
        nextAccountId = Math.max(
          nextAccountId,
          Number(account.id.replace('demo-account-', '')) + 1,
        );
        if (account.lastActiveAt) {
          activeAccounts.add(account.id);
        }
      }
    }

    if (Array.isArray(saved?.audit)) {
      for (const entry of [...saved.audit].reverse()) {
        if (
          entry?.event === 'account.create' &&
          entry.objectType === 'account'
        ) {
          auditEntries.unshift({ ...entry, id: auditEntries.length + 1 });
        }
      }
    }
  } catch {
    /* Corrupt synthetic accounts start fresh. */
  }
  const persistAccounts = () => {
    try {
      storage?.setItem(
        accountStorageKey,
        JSON.stringify({
          records: data.accounts
            .filter((a) => createdAccountIds.has(a.id))
            .map((account) => ({
              account,
              credential: accountCredentials.get(account.id),
            })),
          audit: auditEntries.filter((e) => e.event === 'account.create'),
        }),
      );
    } catch {
      /* Demo remains available in memory. */
    }
  };
  const rememberDemoUser = () => {
    try {
      if (user) {
        storage?.setItem('crm-demo-session', user.username);
      } else {
        storage?.removeItem('crm-demo-session');
      }
    } catch {
      /* Optional demo storage. */
    }
  };
  const importStorageKey = 'crm-demo-imports-v1';
  const importedIds = new Set<number>();
  const persistImports = () => {
    try {
      storage?.setItem(
        importStorageKey,
        JSON.stringify({
          records: data.candidates
            .filter((c) => importedIds.has(c.id))
            .map((candidate) => ({
              candidate,
              lastAction: lastActions.get(candidate.id),
            })),
          audit: auditEntries.filter((e) => e.event === 'resume.import'),
        }),
      );
    } catch {
      /* In-memory demo remains available. */
    }
  };
  try {
    const saved = JSON.parse(storage?.getItem(importStorageKey) ?? 'null');
    if (saved && Array.isArray(saved.records)) {
      for (const item of saved.records) {
        const candidate = item?.candidate;
        const invalid =
          !candidate ||
          !Number.isSafeInteger(candidate.id) ||
          candidate.id < 1 ||
          !['work', 'robotaua'].includes(candidate.source) ||
          !/^\d+$/.test(candidate.externalId) ||
          !candidate.acceptedAt ||
          typeof candidate.phone !== 'string' ||
          !normalizedPhone(candidate.phone) ||
          [...data.queue, ...data.candidates].some(
            (row) => row.id === candidate.id,
          );

        if (invalid) {
          continue;
        }

        data.candidates.push(candidate);
        importedIds.add(candidate.id);
        approvedInScenario.push(candidate.source);
        if (
          item.lastAction &&
          typeof item.lastAction.actor === 'string' &&
          typeof item.lastAction.occurredAt === 'string'
        ) {
          lastActions.set(candidate.id, item.lastAction);
        }
      }
    }

    if (Array.isArray(saved?.audit)) {
      for (const entry of saved.audit) {
        if (
          entry?.event === 'resume.import' &&
          importedIds.has(entry.objectId)
        ) {
          auditEntries.unshift({ ...entry, id: auditEntries.length + 1 });
        }
      }
    }

    grantActive();
  } catch {
    /* Corrupt demo storage starts fresh. */
  }
  const cityStorageKey = 'crm-demo-cities-v1';
  let nextCityId = Math.max(0, ...data.cities.map((c) => c.id)) + 1;
  try {
    const saved = JSON.parse(storage?.getItem(cityStorageKey) ?? 'null');
    if (
      Array.isArray(saved?.cities) &&
      saved.cities.every(
        (c: (typeof data.cities)[number]) =>
          c &&
          Number.isSafeInteger(c.id) &&
          c.id > 0 &&
          typeof c.name === 'string' &&
          (['work', 'robotaua'] as const).every(
            (source) =>
              typeof c.sources?.[source]?.externalId === 'string' &&
              typeof c.sources?.[source]?.enabled === 'boolean',
          ) &&
          !Object.keys(citySettingsErrors(c.sources)).length,
      )
    ) {
      data.cities = saved.cities;
      nextCityId = Math.max(
        nextCityId,
        ...data.cities.map((c) => c.id + 1),
        Number.isSafeInteger(saved.nextCityId) ? saved.nextCityId : 1,
      );
      if (Array.isArray(saved.audit)) {
        for (const entry of [...saved.audit].reverse()) {
          if (
            entry?.objectType === 'city' &&
            ['city.create', 'city.update', 'city.delete'].includes(entry.event)
          ) {
            auditEntries.unshift({ ...entry, id: auditEntries.length + 1 });
          }
        }
      }
    }
  } catch {
    /* Corrupt demo settings use seed data. */
  }
  const persistCities = () => {
    try {
      storage?.setItem(
        cityStorageKey,
        JSON.stringify({
          cities: data.cities,
          nextCityId,
          audit: auditEntries.filter((e) => e.objectType === 'city'),
        }),
      );
    } catch {
      /* In-memory demo stays usable. */
    }
  };
  const purgeSources = (sources: readonly Source[]) =>
    [...new Set(sources)].sort();
  const validSources = (sources: readonly Source[]) =>
    sources.length > 0 &&
    sources.every((s) => s === 'work' || s === 'robotaua');
  const purgeIds = (sources: readonly Source[]) =>
    data.queue
      .filter(
        (c) =>
          !c.acceptedAt && c.source !== 'manual' && sources.includes(c.source),
      )
      .map((c) => c.id)
      .sort((a, b) => a - b);
  const readKey = 'crm-demo-read-events-v1';
  const readEvents = new Set<string>();
  try {
    const saved = JSON.parse(storage?.getItem(readKey) ?? '[]');
    if (Array.isArray(saved)) {
      saved
        .filter((v): v is string => typeof v === 'string')
        .forEach((v) => readEvents.add(v));
    }
  } catch {
    /* Corrupt demo storage starts fresh. */
  }
  const persistReads = () => {
    try {
      storage?.setItem(readKey, JSON.stringify([...readEvents]));
    } catch {
      /* In-memory demo remains usable. */
    }
  };
  const seedArrivals = (): Arrival[] =>
    Array.from({ length: 2 }, () => ({
      source: 'work',
      city: 'Дніпро',
      visibleAt: FIXED_NOW,
    }));
  let arrivals = seedArrivals();
  const checkpoints = new Map<string, number>();
  const serverNow = () =>
    new Date(
      Math.max(
        Date.parse(clock),
        ...arrivals.map((a) => Date.parse(a.visibleAt)),
      ),
    ).toISOString();
  const eventKey = (id: string) => `${user!.id}:${id}`;
  const visibleEvent = (event: Notification) => {
    if (event.kind === 'callback') {
      return Boolean(user && event.ownerId === user.id);
    }

    return subscriptionsForUser().some(
      (s) =>
        s.source === event.source &&
        (sourceAccess(s, clock) === 'active' ||
          (s.hasHistory &&
            (event.kind === 'subscription' ||
              Boolean(
                s.endsAt && Date.parse(event.createdAt) <= Date.parse(s.endsAt),
              )))),
    );
  };
  const scenarios = new Map<Operation, Scenario>();
  const waits = new Map<Operation, Set<() => void>>();
  const noteKey = (id: number) => `${user!.id}:${id}`;
  const statusOf = (id: number): Status =>
    statuses.get(noteKey(id)) ?? STATUSES[(id - 1) % STATUSES.length] ?? 'new';
  const find = (id: number) => data.candidates.find((c) => c.id === id);
  const detail = (id: number): Result<Candidate> => {
    const candidate = find(id);
    return candidate
      ? canReadCandidate(candidate)
        ? ok(candidate)
        : failure(403, 'Нет доступа к резюме')
      : failure(404, 'Кандидат не найден');
  };
  function filter(query: CandidateQuery) {
    const city = CITY_OPTIONS.find((c) => c.code === query.city)?.residenceCity;
    return data.candidates
      .filter(
        (c) =>
          canReadCandidate(c) &&
          (!query.sources?.length ||
            (c.source !== 'manual' && query.sources.includes(c.source))) &&
          (!query.city || c.city === city) &&
          (!query.statuses?.length ||
            query.statuses.includes(statusOf(c.id)!)) &&
          (!query.q ||
            `${c.fullName ?? ''} ${c.jobTitle ?? ''} ${c.phone ?? ''}`
              .toLocaleLowerCase()
              .includes(query.q.toLocaleLowerCase())) &&
          (!query.startAt || c.createdAt >= query.startAt) &&
          (!query.endAt || c.createdAt <= query.endAt) &&
          (query.hasNote === undefined ||
            Boolean(notes.get(noteKey(c.id))) === query.hasNote),
      )
      .sort((a, b) =>
        query.ordering === 'oldest'
          ? a.createdAt.localeCompare(b.createdAt) || a.id - b.id
          : b.createdAt.localeCompare(a.createdAt) || a.id - b.id,
      );
  }
  async function run<T>(
    operation: Operation,
    permission: 'public' | 'signed' | 'admin',
    action: () => Result<T>,
    empty?: () => Result<T>,
  ): Promise<Result<T>> {
    const currentRevision = revision;
    const currentUser = user?.id;
    if (permission !== 'public' && !user) {
      return failure(401, 'Войдите в деморежим');
    }
    if (permission === 'admin' && user?.role !== 'admin') {
      return failure(403, 'Требуется роль администратора');
    }
    const scenario = scenarios.get(operation) ?? 'success';
    if (scenario === 'loading') {
      await new Promise<void>((resolve) => {
        const set = waits.get(operation) ?? new Set();
        set.add(resolve);
        waits.set(operation, set);
      });
    }
    if (
      revision !== currentRevision ||
      (permission !== 'public' && currentUser !== user?.id)
    ) {
      return failure(409, 'Демосценарий или пользователь изменён');
    }
    if (scenario === 'error') {
      return failure(503, 'Сценарий: сервер временно недоступен');
    }
    if (scenario === 'forbidden') {
      return failure(403, 'Сценарий: доступ запрещён');
    }
    if (scenario === 'conflict') {
      return failure(409, 'Сценарий: запись уже изменена');
    }
    if (scenario === 'offline') {
      return {
        kind: 'error',
        code: 'network',
        message: 'Сценарий: нет соединения',
      };
    }
    return structuredClone(scenario === 'empty' && empty ? empty() : action());
  }
  function release(operation?: Operation) {
    for (const [key, pending] of waits) {
      if (!operation || operation === key) {
        pending.forEach((resolve) => resolve());
        waits.delete(key);
      }
    }
  }
  const services: Services = {
    settings: {
      support: () =>
        run('settings.support', 'signed', () => settings.support()),
      saveSupport: (contact, revision) =>
        run('settings.saveSupport', 'admin', () =>
          settings.saveSupport(contact, revision),
        ),
      telegram: () =>
        run('settings.telegram', 'admin', () => settings.telegram()),
      connectBot: (token, revision) =>
        run('settings.connectBot', 'admin', () =>
          settings.connectBot(token, revision),
        ),
      disconnectBot: (revision) =>
        run('settings.disconnectBot', 'admin', () =>
          settings.disconnectBot(revision),
        ),
      saveDirection: (input, revision) =>
        run('settings.saveDirection', 'admin', () =>
          settings.saveDirection(input, revision),
        ),
      removeDirection: (id, revision) =>
        run('settings.removeDirection', 'admin', () =>
          settings.removeDirection(id, revision),
        ),
      checkDirection: (destination) =>
        run('settings.checkDirection', 'admin', () =>
          settings.checkDirection(destination),
        ),
      testDirection: (id) =>
        run('settings.testDirection', 'admin', () =>
          settings.testDirection(id),
        ),
      delivery: () =>
        run('settings.delivery', 'admin', () => settings.delivery()),
    },
    auth: {
      login: async (username, password) => {
        const generation = revision,
          account = data.accounts.find((a) => a.username === username),
          credential = account ? accountCredentials.get(account.id) : undefined;
        const valid = credential
          ? await matchesDemoPassword(password, credential)
          : password === 'demo';
        return run('auth.login', 'public', () => {
          if (generation !== revision) {
            return failure(409, 'Сессия изменена');
          }
          if (!account || !valid) {
            return failure(401, 'Неверный демологин или пароль');
          }
          account.lastActiveAt = clock;
          activeAccounts.add(account.id);
          user = {
            id: account.id,
            username: account.username,
            displayName: account.displayName,
            role: account.role,
          };
          rememberDemoUser();
          persistAccounts();
          return ok(user);
        });
      },
      restore: () =>
        run('auth.restore', 'public', () => {
          if (!user) {
            let name: string | null = null;
            try {
              name = storage?.getItem('crm-demo-session') ?? null;
            } catch {
              /* No stored demo session. */
            }
            const account = data.accounts.find((a) => a.username === name);
            if (account) {
              user = {
                id: account.id,
                username: account.username,
                displayName: account.displayName,
                role: account.role,
              };
            }
          }
          return ok(user);
        }),
      profile: () => run('auth.profile', 'signed', () => ok(user!)),
      logout: () =>
        run('auth.logout', 'public', () => {
          user = null;
          rememberDemoUser();
          revision++;
          release();
          return ok(undefined);
        }),
    },
    candidates: {
      list: (query) =>
        run(
          'candidates.list',
          'signed',
          () => paginate(filter(query), query),
          () => paginate([], query),
        ),
      detail: (id) => run('candidates.detail', 'signed', () => detail(id)),
      status: (id) =>
        run('candidates.status', 'signed', () => {
          const result = detail(id);
          return result.kind === 'ok' ? ok(statusOf(id)) : result;
        }),
      setStatus: (id, value) =>
        run('candidates.setStatus', 'signed', () => {
          const access = detail(id);
          if (access.kind !== 'ok') {
            return access;
          }
          const status = value ?? 'new';
          if (!STATUSES.includes(status)) {
            return failure(400, 'Неизвестный статус');
          }
          statuses.set(noteKey(id), status);
          return ok(status);
        }),
      note: (id) =>
        run('candidates.note', 'signed', () => {
          const result = detail(id);
          return result.kind === 'ok'
            ? ok(notes.get(noteKey(id)) ?? '')
            : result;
        }),
      setNote: (id, text) =>
        run('candidates.setNote', 'signed', () => {
          const access = detail(id);
          if (access.kind !== 'ok') {
            return access;
          }
          notes.set(noteKey(id), text);
          return ok(text);
        }),
      cityOptions: () =>
        run('candidates.cityOptions', 'signed', () => ok(CITY_OPTIONS)),
      statusCounts: (query) =>
        run('candidates.statusCounts', 'signed', () => {
          const counts = Object.fromEntries(
            STATUSES.map((s) => [s, 0]),
          ) as Record<Status, number>;
          filter({ ...query, statuses: undefined }).forEach((c) => {
            const status = statusOf(c.id);
            if (status) {
              counts[status]++;
            }
          });
          return ok(counts);
        }),
    },
    notifications: {
      counts: () =>
        run('notifications.counts', 'signed', () =>
          ok({
            asOf: serverNow(),
            sources: (['work', 'robotaua'] as const).map((source) => {
              const allowed = subscriptionsForUser().some(
                (s) =>
                  s.source === source && sourceAccess(s, clock) === 'active',
              );
              const rows = allowed
                ? arrivals.filter(
                    (a) =>
                      a.source === source &&
                      Date.parse(a.visibleAt) >
                        (checkpoints.get(user!.id + ':' + source) ?? 0),
                  )
                : [];
              const cities = [...new Set(rows.map((a) => a.city))].map(
                (city) => ({
                  city,
                  count: rows.filter((a) => a.city === city).length,
                }),
              );
              return { source, count: rows.length, cities };
            }),
          }),
        ),
      acknowledge: (source, asOf) =>
        run('notifications.acknowledge', 'signed', () => {
          const through = Date.parse(asOf);
          if (!Number.isFinite(through) || through > Date.parse(serverNow())) {
            return failure(400, 'Некорректная отметка времени');
          }
          if (
            !subscriptionsForUser().some(
              (s) => s.source === source && sourceAccess(s, clock) === 'active',
            )
          ) {
            return failure(403, 'Нет активной подписки');
          }
          const key = user!.id + ':' + source;
          checkpoints.set(key, Math.max(checkpoints.get(key) ?? 0, through));
          return ok(undefined);
        }),
      list: () =>
        run(
          'notifications.list',
          'signed',
          () =>
            ok(
              data.notifications.filter(visibleEvent).map((e) => ({
                ...e,
                read: e.read || readEvents.has(eventKey(e.id)),
              })),
            ),
          () => ok([]),
        ),
      markRead: (id) =>
        run('notifications.markRead', 'signed', () => {
          const event = data.notifications.find((e) => e.id === id);
          if (!event) {
            return failure(404, 'Уведомление не найдено');
          }
          if (!visibleEvent(event)) {
            return failure(403, 'Нет доступа к уведомлению');
          }
          readEvents.add(eventKey(id));
          persistReads();
          return ok(undefined);
        }),
      scheduleCallback: (input) =>
        run('notifications.scheduleCallback', 'signed', () => {
          const access = detail(input.candidateId);
          if (access.kind !== 'ok') {
            return access;
          }

          const dueAtMs = Date.parse(input.dueAt);
          if (!Number.isFinite(dueAtMs)) {
            return failure(400, 'Некорректное время напоминания');
          }

          if (dueAtMs <= Date.now() - 60_000) {
            return failure(400, 'Время напоминания уже прошло');
          }

          const candidate = access.data;
          const source: Source =
            candidate.source === 'manual' ? 'work' : candidate.source;
          const name = candidate.fullName?.trim() || 'кандидат без имени';
          const dueLabel = new Date(dueAtMs).toLocaleString('ru-RU', {
            day: 'numeric',
            month: 'long',
            hour: '2-digit',
            minute: '2-digit',
          });

          data.notifications = data.notifications.filter(
            (event) =>
              !(
                event.kind === 'callback' &&
                event.ownerId === user!.id &&
                event.candidateId === candidate.id &&
                !event.read &&
                !readEvents.has(eventKey(event.id))
              ),
          );

          const event: Notification = {
            id: `callback-${user!.id}-${candidate.id}-${dueAtMs}`,
            kind: 'callback',
            title: `Перезвон: ${name}`,
            body: `Напоминание на ${dueLabel}`,
            createdAt: new Date().toISOString(),
            read: false,
            source,
            city: candidate.city ?? undefined,
            candidateId: candidate.id,
            ownerId: user!.id,
            dueAt: new Date(dueAtMs).toISOString(),
          };

          data.notifications.unshift(event);
          return ok(event);
        }),
    },
    subscriptions: {
      list: () =>
        run('subscriptions.list', 'signed', () =>
          ok(
            subscriptionsForUser().map((s) => ({
              ...s,
              state: subscriptionTiming(s, clock).expired
                ? 'expired'
                : subscriptionTiming(s, clock).expiring
                  ? 'expiring'
                  : s.state,
            })),
          ),
        ),
    },
    moderation: {
      list: (query) =>
        run(
          'moderation.list',
          'admin',
          () =>
            paginate(
              [...data.queue, ...data.candidates]
                .filter(
                  (c) =>
                    (query.accepted === undefined ||
                      Boolean(c.acceptedAt) === query.accepted) &&
                    (query.skipped === undefined ||
                      skipped.has(c.id) === query.skipped) &&
                    (query.filled === undefined ||
                      Boolean(c.filledAt) === query.filled) &&
                    c.isTrash === (query.isTrash ?? false) &&
                    (!query.source || c.source === query.source),
                )
                .sort(
                  (a, b) =>
                    Date.parse(b.createdAt) - Date.parse(a.createdAt) ||
                    a.id - b.id,
                ),
              query,
            ),
          () => paginate([], query),
        ),
      summary: (query) =>
        run('moderation.summary', 'admin', () => {
          const rows = data.queue.filter(
            (c) =>
              !c.acceptedAt &&
              !c.isTrash &&
              (!query.source || c.source === query.source),
          );
          return ok({
            pending: rows.filter((c) => !skipped.has(c.id)).length,
            skipped: rows.filter((c) => skipped.has(c.id)).length,
            approvedToday:
              (query.source ? 63 : 126) +
              approvedInScenario.filter(
                (s) => !query.source || s === query.source,
              ).length,
          });
        }),
      detail: (id) =>
        run('moderation.detail', 'admin', () => {
          const row = [...data.queue, ...data.candidates].find(
            (c) => c.id === id,
          );
          return row ? ok(row) : failure(404, 'Резюме не найдено');
        }),
      review: (id, query) =>
        run('moderation.review', 'admin', () => {
          const candidate = [...data.queue, ...data.candidates].find(
            (c) => c.id === id,
          );
          if (!candidate) {
            return failure(404, 'Резюме не найдено');
          }
          const rows = data.queue
            .filter(
              (c) =>
                !c.acceptedAt &&
                !c.isTrash &&
                (query.source === 'all' || query.source === c.source) &&
                skipped.has(c.id) === (query.status === 'skipped'),
            )
            .sort(
              (a, b) => b.createdAt.localeCompare(a.createdAt) || a.id - b.id,
            );
          const index = rows.findIndex((c) => c.id === id);
          const match = [...data.candidates, ...data.queue].find(
            (c) => sameResume(c, candidate) && !c.isTrash,
          );
          const automaticId = automaticRepeats.get(id);
          return ok({
            candidate,
            revision: versionOf(id),
            skipped: skipped.has(id),
            position: index < 0 ? null : index + 1,
            total: rows.length,
            nextId: rows[index + 1]?.id ?? null,
            duplicate: automaticId
              ? {
                  kind: 'exact' as const,
                  candidateId: automaticId,
                  automatic: true,
                }
              : match
                ? {
                    kind: 'exact' as const,
                    candidateId: match.id,
                    automatic: false,
                  }
                : { kind: 'none' as const },
            lastAction: lastActions.get(id) ?? {
              actor: 'Система',
              occurredAt: candidate.createdAt,
              event: 'resume.arrived',
            },
          });
        }),
      approve: (id, phone, expected) =>
        run('moderation.approve', 'admin', () => {
          const row = actionable(id, expected);
          if (!row) {
            return failure(409, 'Резюме уже обработано');
          }
          const normalized = normalizedPhone(phone);
          if (!normalized) {
            return {
              kind: 'error',
              code: 'validation',
              status: 400,
              message: 'Укажите полный номер с кодом страны',
              fields: { phone: 'Укажите полный номер с кодом страны' },
            };
          }
          row.phone = normalized;
          row.acceptedAt = clock;
          data.candidates.push(row);
          data.queue = data.queue.filter((c) => c.id !== id);
          skipped.delete(id);
          if (row.source !== 'manual') {
            approvedInScenario.push(row.source);
          }
          decide(id, 'resume.approve', {});
          return ok(row);
        }),
      reject: (id, expected, comment = '') =>
        run('moderation.reject', 'admin', () => {
          const row = actionable(id, expected);
          if (!row) {
            return failure(409, 'Резюме уже обработано');
          }
          row.isTrash = true;
          skipped.delete(id);
          decide(id, 'resume.reject', { comment });
          return ok(undefined);
        }),
      skip: (id, expected) =>
        run('moderation.skip', 'admin', () => {
          if (!actionable(id, expected)) {
            return failure(409, 'Резюме уже обработано');
          }
          if (!skipped.has(id)) {
            skipped.add(id);
            decide(id, 'resume.skip', { shared: true });
          }
          return ok(undefined);
        }),
      previewPurge: (input) =>
        run('moderation.previewPurge', 'admin', () => {
          if (!validSources(input.sources)) {
            return failure(400, 'Выберите источники');
          }
          const sources = purgeSources(input.sources);
          const ids = purgeIds(sources);
          const token = `demo-purge-${++previewSerial}`;
          // Only the most recent review by this administrator remains actionable.
          for (const [key, preview] of purgePreviews) {
            if (preview.actor === user!.id) {
              purgePreviews.delete(key);
            }
          }
          purgePreviews.set(token, { actor: user!.id, sources, ids });
          return ok({ sources, count: ids.length, token });
        }),
      purge: (input) =>
        run('moderation.purge', 'admin', () => {
          const preview = purgePreviews.get(input.confirmationToken);
          if (
            !preview ||
            preview.actor !== user!.id ||
            JSON.stringify(preview.sources) !==
              JSON.stringify(purgeSources(input.sources))
          ) {
            return failure(
              409,
              'Получите новый расчёт очистки и подтвердите его',
            );
          }
          purgePreviews.delete(input.confirmationToken);
          const ids = purgeIds(preview.sources);
          if (JSON.stringify(ids) !== JSON.stringify(preview.ids)) {
            return failure(
              409,
              'Состав резюме изменился. Проверьте новый объём очистки',
            );
          }
          const selected = new Set(ids);
          data.queue = data.queue.filter((c) => !selected.has(c.id));
          ids.forEach((id) => skipped.delete(id));
          record('resume.purge', null, {
            sources: preview.sources,
            deleted: ids.length,
            period: 'all',
          });
          return ok({ deleted: ids.length });
        }),
    },
    import: {
      preview: (url) =>
        run<ImportPreview>(
          'import.preview',
          'admin',
          () => {
            const link = parseResumeLink(url);
            if (!link) {
              return {
                kind: 'error',
                code: 'validation',
                message:
                  'Нужна прямая HTTPS-ссылка на резюме Work.ua или Robota.ua',
                fields: { url: 'Проверьте ссылку' },
              };
            }
            const existing = existingImport(link.source, link.externalId);
            if (existing) {
              return ok({ kind: 'duplicate' as const, candidate: existing });
            }
            const candidate = importFixtures.get(
              link.source + ':' + link.externalId,
            );
            if (!candidate) {
              return failure(
                404,
                'Резюме не найдено или недоступно на площадке',
              );
            }
            const token = 'demo-import-' + ++importSerial;
            importPreviews.set(token, {
              actor: user!.id,
              candidate: structuredClone({
                ...candidate,
                originalUrl: link.url,
              }),
            });
            return ok({ kind: 'ready' as const, token, candidate });
          },
          () => failure(404, 'Резюме не найдено'),
        ),
      importResume: (input) =>
        run<ImportOutcome>('import.importResume', 'admin', () => {
          if (!('previewToken' in input)) {
            return failure(409, 'Загрузите предпросмотр заново');
          }
          const preview = importPreviews.get(input.previewToken);
          if (!preview || preview.actor !== user!.id) {
            return failure(409, 'Загрузите предпросмотр заново');
          }
          const phone = normalizedPhone(input.phone);
          if (!phone) {
            return {
              kind: 'error',
              code: 'validation',
              message: 'Проверьте полный номер телефона',
              fields: { phone: 'Укажите полный международный номер' },
            };
          }
          const existing = existingImport(
            preview.candidate.source,
            preview.candidate.externalId,
          );
          if (existing) {
            return ok({ kind: 'existing' as const, candidate: existing });
          }
          const id =
            Math.max(
              0,
              ...data.candidates.map((c) => c.id),
              ...data.queue.map((c) => c.id),
            ) + 1;
          const candidate: Candidate = {
            ...structuredClone(preview.candidate),
            id,
            phone,
            createdAt: clock,
            acceptedAt: clock,
            claimedAt: null,
            isTrash: false,
            visibleAt: clock,
          };
          data.candidates.push(candidate);
          grantActive();
          approvedInScenario.push(preview.candidate.source);
          decide(id, 'resume.import', {
            source: candidate.source,
            externalId: candidate.externalId,
            phone,
          });
          importedIds.add(id);
          persistImports();
          return ok({ kind: 'created' as const, candidate });
        }),
      createManual: () =>
        run('import.createManual', 'admin', () =>
          unavailable(
            'D38',
            'Отдельная форма свободного ввода не входит в согласованный flow',
          ),
        ),
    },
    cities: {
      search: (query) =>
        run(
          'cities.search',
          'admin',
          () =>
            ok(
              structuredClone(
                DEMO_CITY_CATALOG.filter((c) =>
                  c.name
                    .toLocaleLowerCase('ru')
                    .includes(query.trim().toLocaleLowerCase('ru')),
                ),
              ),
            ),
          () => ok([]),
        ),
      list: (query) =>
        run(
          'cities.list',
          'admin',
          () => paginate(data.cities, query),
          () => paginate([], query),
        ),
      detail: (id) =>
        run('cities.detail', 'admin', () => {
          const city = data.cities.find((c) => c.id === id);
          return city ? ok(city) : failure(404, 'Город не найден');
        }),
      create: (input) =>
        run('cities.create', 'admin', () => {
          const option = input.catalogKey
            ? DEMO_CITY_CATALOG.find((c) => c.key === input.catalogKey)
            : undefined;
          const name = (option?.name ?? input.name).trim();
          if (!name) {
            return {
              kind: 'error',
              code: 'validation',
              message: 'Укажите название города',
              fields: { name: 'Обязательное поле' },
            };
          }
          if (input.catalogKey && !option) {
            return {
              kind: 'error',
              code: 'validation',
              message: 'Выберите город из справочника',
              fields: { city: 'Нужен выбор из справочника' },
            };
          }
          if (data.cities.some((c) => c.name === name)) {
            return failure(409, 'Этот город уже добавлен');
          }
          const sources = Object.fromEntries(
            (['work', 'robotaua'] as const).map((source) => {
              const patch = input.sources?.[source];
              return [
                source,
                {
                  externalId:
                    patch?.externalId ?? option?.sources[source] ?? '',
                  ageFrom: patch?.ageFrom ?? null,
                  ageTo: patch?.ageTo ?? null,
                  enabled: patch?.enabled ?? false,
                  processedAt: null,
                },
              ];
            }),
          ) as (typeof data.cities)[number]['sources'];
          const fields = citySettingsErrors(sources);
          if (Object.keys(fields).length) {
            return {
              kind: 'error',
              code: 'validation',
              message: 'Проверьте настройки города',
              fields,
            };
          }
          const city = { id: nextCityId++, name, sources };
          data.cities.push(city);
          record('city.create', city.id, city, 'city');
          persistCities();
          return ok(city);
        }),
      update: (id, input) =>
        run('cities.update', 'admin', () => {
          const index = data.cities.findIndex((c) => c.id === id);
          if (index < 0) {
            return failure(404, 'Город не найден');
          }
          const before = data.cities[index],
            next = structuredClone(before);
          for (const source of ['work', 'robotaua'] as const) {
            const patch = input.sources?.[source];
            if (patch) {
              for (const key of [
                'externalId',
                'ageFrom',
                'ageTo',
                'enabled',
              ] as const) {
                if (patch[key] !== undefined) {
                  Object.assign(next.sources[source], { [key]: patch[key] });
                }
              }
            }
          }
          const fields = citySettingsErrors(next.sources);
          if (Object.keys(fields).length) {
            return {
              kind: 'error',
              code: 'validation',
              message: 'Проверьте настройки города',
              fields,
            };
          }
          data.cities[index] = next;
          record('city.update', id, { before, after: next }, 'city');
          persistCities();
          return ok(next);
        }),
      remove: (id) =>
        run('cities.remove', 'admin', () => {
          const city = data.cities.find((c) => c.id === id);
          if (!city) {
            return failure(404, 'Город не найден');
          }
          data.cities = data.cities.filter((c) => c.id !== id);
          record('city.delete', id, { name: city.name }, 'city');
          persistCities();
          return ok(undefined);
        }),
    },
    accounts: {
      summary: () =>
        run('accounts.summary', 'admin', () =>
          ok({
            users: data.accounts.filter((a) => a.role === 'client').length,
            administrators: data.accounts.filter((a) => a.role === 'admin')
              .length,
            activeToday: activeAccounts.size,
          }),
        ),
      list: (query) =>
        run(
          'accounts.list',
          'admin',
          () =>
            paginate(
              data.accounts.filter(
                (a) =>
                  (!query.role || a.role === query.role) &&
                  (!query.q ||
                    a.username.includes(query.q) ||
                    a.displayName.includes(query.q)),
              ),
              query,
            ),
          () => paginate([], query),
        ),
      create: async (input) => {
        const generation = revision,
          actor = user?.id;
        if (!user) {
          return failure(401, 'Войдите в деморежим');
        }
        if (user.role !== 'admin') {
          return failure(403, 'Требуется роль администратора');
        }
        const fields: Record<string, string> = {};
        if (!input.displayName?.trim()) {
          fields.displayName = 'Введите имя';
        }
        if (!input.username?.trim()) {
          fields.username = 'Введите логин';
        }
        if (!input.password?.trim()) {
          fields.password = 'Задайте пароль';
        }
        if (!['client', 'admin'].includes(input.role)) {
          fields.role = 'Выберите роль';
        }
        if (Object.keys(fields).length) {
          return {
            kind: 'error',
            code: 'validation',
            message: 'Заполните обязательные поля',
            fields,
          };
        }
        const credential = await demoPassword(input.password);
        return run('accounts.create', 'admin', () => {
          if (generation !== revision || actor !== user?.id) {
            return failure(409, 'Сессия изменена');
          }
          const username = input.username.trim();
          if (data.accounts.some((a) => a.username === username)) {
            return {
              kind: 'error',
              code: 'validation',
              status: 409,
              message: 'Этот логин уже занят',
              fields: { username: 'Выберите другой логин' },
            };
          }
          const account = {
            id: 'demo-account-' + nextAccountId++,
            username,
            displayName: input.displayName.trim(),
            role: input.role,
            createdAt: clock,
            lastActiveAt: null,
          };
          data.accounts.push(account);
          createdAccountIds.add(account.id);
          accountCredentials.set(account.id, credential);
          record(
            'account.create',
            null,
            {
              accountId: account.id,
              username,
              displayName: account.displayName,
              role: account.role,
            },
            'account',
          );
          persistAccounts();
          return ok(account);
        });
      },
    },
    statistics: {
      read: (query) =>
        run(
          'statistics.read',
          'admin',
          () => {
            const start = Date.parse(query.startAt),
              end = Date.parse(query.endAt);
            if (
              !['all', 'work', 'robotaua'].includes(query.source) ||
              !Number.isFinite(start) ||
              !Number.isFinite(end) ||
              start > end
            ) {
              return {
                kind: 'error',
                code: 'validation',
                message: 'Нужен корректный явный интервал.',
              };
            }
            const during = (value: string | null) =>
              value !== null &&
              Date.parse(value) >= start &&
              Date.parse(value) < end;
            const source = (value: string) =>
              value !== 'manual' &&
              (query.source === 'all' || query.source === value);
            const manual = data.candidates.filter(
              (c) => source(c.source) && during(c.acceptedAt),
            ).length;
            const automatic = auditEntries.filter(
              (e) =>
                e.event === 'resume.autoapprove' &&
                during(e.occurredAt) &&
                e.body &&
                typeof e.body === 'object' &&
                'source' in e.body &&
                typeof e.body.source === 'string' &&
                source(e.body.source),
            ).length;
            const pending = data.queue.filter(
              (c) =>
                source(c.source) &&
                !c.acceptedAt &&
                !c.isTrash &&
                during(c.createdAt),
            ).length;
            return ok({
              ...query,
              manual,
              automatic,
              pending,
              total: manual + automatic,
            });
          },
          () => ok({ ...query, manual: 0, automatic: 0, pending: 0, total: 0 }),
        ),
    },
    audit: {
      employees: () =>
        run(
          'audit.employees',
          'admin',
          () => ok(auditEmployees()),
          () => ok([]),
        ),
      summary: () =>
        run('audit.summary', 'admin', () =>
          ok({
            recent: auditEmployees()
              .flatMap((user) => {
                const e = auditEntries
                  .filter((e) => e.user?.username === user.username)
                  .sort(
                    (a, b) =>
                      Date.parse(b.occurredAt) - Date.parse(a.occurredAt) ||
                      b.id - a.id,
                  )[0];
                return e ? [{ user, occurredAt: e.occurredAt }] : [];
              })
              .sort(
                (a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt),
              ),
            delivery: { state: auditDelivery, checkedAt: clock },
          }),
        ),
      list: (query) =>
        run(
          'audit.list',
          'admin',
          () => {
            const start = query.startAt ? Date.parse(query.startAt) : -Infinity,
              end = query.endAt ? Date.parse(query.endAt) : Infinity;
            if (Number.isNaN(start) || Number.isNaN(end) || start > end) {
              return failure(400, 'Некорректный период');
            }
            const rows = auditEntries
              .filter(
                (e) =>
                  (!query.event ||
                    canonicalEvent(query.event) === canonicalEvent(e.event)) &&
                  (!query.objectType || query.objectType === e.objectType) &&
                  (!query.username || query.username === e.user?.username) &&
                  (!query.userId || query.userId === e.user?.id) &&
                  (!query.system || e.user === null) &&
                  (!query.requestId || query.requestId === e.requestId) &&
                  (query.objectId === undefined ||
                    query.objectId === e.objectId) &&
                  Date.parse(e.occurredAt) >= start &&
                  Date.parse(e.occurredAt) < end,
              )
              .sort(
                (a, b) =>
                  Date.parse(b.occurredAt) - Date.parse(a.occurredAt) ||
                  b.id - a.id,
              )
              .map((e) => {
                const c =
                  e.objectType === 'resume'
                    ? [...data.candidates, ...data.queue].find(
                        (c) => c.id === e.objectId && !c.isTrash,
                      )
                    : undefined;
                return {
                  ...e,
                  ...(c
                    ? {
                        objectLabel:
                          (c.fullName ?? 'Резюме') +
                          ', ' +
                          (c.source === 'work'
                            ? 'Work.ua'
                            : c.source === 'robotaua'
                              ? 'Robota.ua'
                              : 'Ручное') +
                          ', ID ' +
                          c.id,
                        target: { kind: 'resume' as const, id: c.id },
                      }
                    : {}),
                };
              });
            return paginate(rows, query);
          },
          () => paginate([], query),
        ),
    },
  };
  return {
    services,
    now: () => clock,
    setAuditEntries(entries: AuditEntry[]) {
      auditEntries = structuredClone(entries);
    },
    setAuditDelivery(value: typeof auditDelivery) {
      auditDelivery = value;
    },
    setNow(value: string) {
      if (!Number.isFinite(Date.parse(value))) {
        throw new Error('Invalid mock clock');
      }
      grantActive();
      clock = value;
    },
    setScenario(operation: Operation, scenario: Scenario) {
      scenarios.set(operation, scenario);
    },
    release,
    setSubscriptions(value: Subscription[]) {
      grantActive();
      data.subscriptions = structuredClone(value);
      grantActive();
    },
    addCandidate(candidate: Candidate) {
      data.candidates.push(structuredClone(candidate));
      grantActive();
    },
    addQueueCandidate(candidate: Candidate) {
      if (
        [...data.queue, ...data.candidates].some((c) => c.id === candidate.id)
      ) {
        throw new Error('Duplicate mock resume ID');
      }
      data.queue.push(structuredClone(candidate));
    },
    // Simulates a backend ingestion event, never a browser-side merge of search results.
    receiveResume(candidate: Candidate): {
      kind: 'automatic' | 'queued';
      candidateId: number;
    } {
      if (
        [...data.queue, ...data.candidates].some((c) => c.id === candidate.id)
      ) {
        throw new Error('Duplicate mock resume ID');
      }
      const match = data.candidates.find(
        (c) =>
          sameResume(c, candidate) &&
          c.acceptedAt &&
          c.phone &&
          normalizedPhone(c.phone) &&
          !c.isTrash,
      );
      if (!match) {
        data.queue.push(
          structuredClone({ ...candidate, acceptedAt: null, isTrash: false }),
        );
        return { kind: 'queued', candidateId: candidate.id };
      }
      for (const key of [
        'fullName',
        'jobTitle',
        'photoUrl',
        'city',
        'workLocations',
        'experience',
        'education',
        'originalUrl',
        'filledAt',
        'bumpedAt',
      ] as const) {
        const value = candidate[key];
        if (typeof value === 'string' && value.trim()) {
          match[key] = value;
        }
      }
      if (candidate.age !== null) {
        match.age = candidate.age;
      }
      const incoming = {
        ...structuredClone(candidate),
        acceptedAt: clock,
        phone: match.phone,
      };
      data.queue.push(incoming);
      automaticRepeats.set(candidate.id, match.id);
      lastActions.set(candidate.id, {
        actor: 'Система',
        occurredAt: clock,
        event: 'resume.autoapprove',
      });
      if (match.source !== 'manual') {
        approvedInScenario.push(match.source);
      }
      const id = auditEntries.length + 1;
      auditEntries.unshift({
        id,
        occurredAt: clock,
        user: null,
        event: 'resume.autoapprove',
        objectType: 'resume',
        objectId: match.id,
        requestId: `demo-request-${id}`,
        body: {
          incomingId: candidate.id,
          source: match.source,
          externalId: match.externalId,
        },
      });
      return { kind: 'automatic', candidateId: match.id };
    },
    setImportFixture(candidate: ImportCandidate) {
      importFixtures.set(
        candidate.source + ':' + candidate.externalId,
        structuredClone(candidate),
      );
    },
    addArrival(arrival: Arrival) {
      arrivals.push(structuredClone(arrival));
    },
    addNotification(event: Notification) {
      data.notifications.push(structuredClone(event));
    },
    reset() {
      settings.reset();
      revision++;
      release();
      data = seed();
      clock = FIXED_NOW;
      createdAccountIds.clear();
      accountCredentials.clear();
      activeAccounts.clear();
      data.accounts
        .filter((a) => a.lastActiveAt)
        .forEach((a) => activeAccounts.add(a.id));
      nextAccountId = 4;
      try {
        storage?.removeItem(accountStorageKey);
        storage?.removeItem('crm-demo-session');
      } catch {
        /* Optional storage. */
      }
      delivered.clear();
      data.candidates.forEach((c) => delivered.add(c.id));
      user = null;
      notes.clear();
      statuses.clear();
      skipped.clear();
      resumeVersions.clear();
      lastActions.clear();
      automaticRepeats.clear();
      purgePreviews.clear();
      importPreviews.clear();
      resetImportFixtures();
      importedIds.clear();
      try {
        storage?.removeItem(importStorageKey);
        storage?.removeItem(cityStorageKey);
        nextCityId = Math.max(0, ...data.cities.map((c) => c.id)) + 1;
      } catch {
        /* Storage is optional. */
      }
      approvedInScenario = [];
      auditEntries = auditSeed();
      auditDelivery = 'not-configured';
      readEvents.clear();
      persistReads();
      arrivals = seedArrivals();
      checkpoints.clear();
      scenarios.clear();
    },
  };
}
export type MockController = ReturnType<typeof createMockServices>;
