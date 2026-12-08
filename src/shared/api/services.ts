import type * as DTO from './generated/dto.ts';
import { schemas } from './generated/schemas.ts';
import { matchesSchema } from './schema.ts';
import { readApiError } from './errors.ts';
import {
  apiSource,
  candidateRequest,
  serializeQuery,
  type QueryValue,
} from './query.ts';
import {
  ok,
  unavailable,
  type Candidate,
  type City,
  type CityInput,
  type CityPatch,
  type Page,
  type Profile,
  type Result,
  type Services,
  type Source,
} from './contracts.ts';
import {
  authWireSchemas,
  mapActiveSubscriptions,
  mapCurrentUserProfile,
  type AuthTokenPair,
  type CurrentUser,
} from './auth-wire.ts';
import {
  clearRefreshToken,
  readRefreshToken,
  refreshAccess,
  setAccessToken,
  writeRefreshToken,
} from './client.ts';

export type Transport = (path: string, init?: RequestInit) => Promise<Response>;
function source(value: DTO.Source373Enum): Source | 'manual' {
  if (value === 'work_ua') {
    return 'work';
  }
  if (value === 'robota_ua') {
    return 'robotaua';
  }
  return 'manual';
}
const knownSource = (value: 'work_ua' | 'robota_ua'): Source =>
  value === 'work_ua' ? 'work' : 'robotaua';
const missing = (code: string, reason: string) => async () =>
  unavailable(code, reason);
const map = <T, U>(result: Result<T>, convert: (data: T) => U): Result<U> =>
  result.kind === 'ok' ? ok(convert(result.data)) : result;

function candidate(data: DTO.ResumeRead | DTO.ClientResumeRead): Candidate {
  return {
    id: data.id,
    source: source(data.source),
    externalId: data.external_id,
    fullName: data.full_name,
    jobTitle: data.job_title,
    age: data.age,
    photoUrl: data.photo_url,
    phone: data.phone,
    city: data.residence_city,
    workLocations: data.work_locations,
    experience: data.work_experience,
    education: data.education,
    createdAt: data.created_at,
    filledAt: data.filled_at,
    bumpedAt: data.bumped_at,
    claimedAt: data.claimed_at,
    acceptedAt: data.accepted_at,
    isTrash: data.is_trash,
    ...('visible_at' in data ? { visibleAt: data.visible_at } : {}),
  };
}
function city(data: DTO.CityRead): City {
  return {
    id: data.id,
    name: data.name,
    sources: {
      work: {
        externalId: data.work_ua_id,
        ageFrom: data.work_ua_age_from,
        ageTo: data.work_ua_age_to,
        enabled: data.work_ua_enabled,
        processedAt: data.work_ua_processed_at,
      },
      robotaua: {
        externalId: data.robota_ua_id,
        ageFrom: data.robota_ua_age_from,
        ageTo: data.robota_ua_age_to,
        enabled: data.robota_ua_enabled,
        processedAt: data.robota_ua_processed_at,
      },
    },
  };
}
function cityBody(input: CityPatch): DTO.PatchedCityWrite {
  const body: Record<string, unknown> = {};
  if (input.name !== undefined) {
    body.name = input.name;
  }
  const fields = {
    externalId: 'id',
    ageFrom: 'age_from',
    ageTo: 'age_to',
    enabled: 'enabled',
  } as const;
  for (const key of ['work', 'robotaua'] as const) {
    const settings = input.sources?.[key];
    if (!settings) {
      continue;
    }

    for (const field of Object.keys(fields) as (keyof typeof fields)[]) {
      if (settings[field] !== undefined) {
        body[`${apiSource(key)}_${fields[field]}`] = settings[field];
      }
    }
  }
  return body;
}
function page<T, U>(
  data: {
    results: T[];
    count: number;
    current_page: number;
    page_size: number;
    total_pages: number;
  },
  convert: (row: T) => U,
): Page<U> {
  return {
    items: data.results.map(convert),
    count: data.count,
    page: data.current_page,
    pageSize: data.page_size,
    totalPages: data.total_pages,
  };
}

/** Inject transport; this module has no browser session or mock dependencies. */
export function createApiServices(
  request: Transport,
  cityCodes: Readonly<Record<string, string>> = {},
  logout: () => void = () => {},
): Services {
  async function send<T>(
    path: string,
    responseSchema: string,
    method = 'GET',
    body?: unknown,
    requestSchema?: string,
  ): Promise<Result<T>> {
    // Validate exactly the wire value: JSON drops undefined but preserves null/false/empty strings.
    if (body !== undefined) {
      body = JSON.parse(JSON.stringify(body));
    }
    const catalog = { ...schemas, ...authWireSchemas };
    if (
      requestSchema &&
      !matchesSchema(body, catalog[requestSchema], catalog)
    ) {
      return {
        kind: 'error',
        code: 'validation',
        message: 'Запрос не соответствует опубликованной схеме.',
      };
    }
    let response: Response;
    try {
      response = await request(path, {
        method,
        ...(body !== undefined
          ? {
              body: JSON.stringify(body),
              headers: { 'Content-Type': 'application/json' },
            }
          : {}),
      });
    } catch {
      return {
        kind: 'error',
        code: 'network',
        message: 'Нет соединения с сервером.',
      };
    }
    const requestId = response.headers.get('X-Request-ID') || undefined;
    if (!response.ok) {
      const error = await readApiError(response);
      return {
        kind: 'error',
        code: 'http',
        status: response.status,
        message: error.message,
        fields: error.fields,
        requestId,
      };
    }
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return {
        kind: 'error',
        code: 'contract',
        status: response.status,
        message: 'Сервер вернул некорректный JSON.',
        requestId,
      };
    }
    if (
      !catalog[responseSchema] ||
      !matchesSchema(data, catalog[responseSchema], catalog)
    ) {
      return {
        kind: 'error',
        code: 'contract',
        status: response.status,
        message: 'Ответ сервера не соответствует опубликованной схеме.',
        requestId,
      };
    }
    return ok(data as T);
  }
  const get = <T>(
    path: string,
    schema: string,
    params: Record<string, QueryValue> = {},
  ): Promise<Result<T>> => {
    const hasParams = Object.keys(params).length > 0;
    const url = hasParams ? `${path}?${serializeQuery(params)}` : path;
    return send<T>(url, schema);
  };

  async function loadCurrentUser(): Promise<Result<CurrentUser>> {
    return get<CurrentUser>('/api/v1/users/me/', 'CurrentUser');
  }

  async function loadProfile(): Promise<Result<Profile>> {
    const result = await loadCurrentUser();
    if (result.kind !== 'ok') {
      return result;
    }

    return ok(mapCurrentUserProfile(result.data));
  }

  return {
    settings: {
      support: missing('A21', 'Контакт поддержки ещё не доступен через API.'),
      saveSupport: missing('A21', 'Сохранение настроек ещё не поддержано API.'),
      telegram: missing('A21', 'Настройки Telegram ещё не поддержаны API.'),
      connectBot: missing('A21', 'Подключение бота ещё не поддержано API.'),
      disconnectBot: missing('A21', 'Отключение бота ещё не поддержано API.'),
      saveDirection: missing(
        'A21',
        'Сохранение направления ещё не поддержано API.',
      ),
      removeDirection: missing(
        'A21',
        'Удаление направления ещё не поддержано API.',
      ),
      checkDirection: missing(
        'A21',
        'Проверка прав бота ещё не поддержана API.',
      ),
      testDirection: missing('A21', 'Тестовая отправка ещё не поддержана API.'),
      delivery: missing('A21', 'Сводка Telegram ещё не поддержана API.'),
    },
    auth: {
      login: async (username, password) => {
        const tokens = await send<AuthTokenPair>(
          '/api/v1/token/',
          'AuthTokenPair',
          'POST',
          { username, password },
          'Login',
        );
        if (tokens.kind !== 'ok') {
          return tokens;
        }

        setAccessToken(tokens.data.access);
        writeRefreshToken(tokens.data.refresh);

        const profile = await loadProfile();
        if (profile.kind !== 'ok') {
          setAccessToken(null);
          clearRefreshToken();
        }

        return profile;
      },
      restore: async () => {
        if (!readRefreshToken()) {
          return ok(null);
        }

        const refreshed = await refreshAccess();
        if (!refreshed) {
          setAccessToken(null);
          clearRefreshToken();
          return ok(null);
        }

        const profile = await loadProfile();
        if (profile.kind === 'ok') {
          return profile;
        }

        setAccessToken(null);
        clearRefreshToken();

        if (profile.kind === 'error' && profile.status === 401) {
          return ok(null);
        }

        return profile;
      },
      profile: () => loadProfile(),
      logout: async () => {
        logout();
        return ok(undefined);
      },
    },
    candidates: {
      list: async (query) => {
        const params = candidateRequest(query, cityCodes);
        if (params.kind !== 'ok') {
          return params;
        }
        return map(
          await get<DTO.PaginatedClientResumeReadList>(
            '/api/v1/client/resumes/',
            'PaginatedClientResumeReadList',
            params.data,
          ),
          (data) => page(data, candidate),
        );
      },
      detail: missing('A06', 'Полная карточка по ID отсутствует в контракте.'),
      status: async (id) =>
        map(
          await get<DTO.ResumeStatus>(
            `/api/v1/client/resumes/${id}/status/`,
            'ResumeStatus',
          ),
          (data) => data.status,
        ),
      setStatus: async (id, status) =>
        map(
          await send<DTO.ResumeStatus>(
            `/api/v1/client/resumes/${id}/status/`,
            'ResumeStatus',
            'PATCH',
            { status },
            'PatchedResumeStatus',
          ),
          (data) => data.status,
        ),
      note: async (id) => {
        const result = await get<DTO.ResumeNote>(
          `/api/v1/client/resumes/${id}/note/`,
          'ResumeNote',
        );
        // ReDoc distinguishes an absent personal note from an inaccessible resume.
        if (
          result.kind === 'error' &&
          result.status === 404 &&
          result.message === 'Личная заметка не найдена.'
        ) {
          return ok('');
        }
        return map(result, (data) => data.comment);
      },
      setNote: async (id, text) => {
        if (!text.trim()) {
          return unavailable(
            'A15',
            'Очистка заметки согласована в D17, но не поддержана текущим контрактом API.',
          );
        }
        return map(
          await send<DTO.ResumeNote>(
            `/api/v1/client/resumes/${id}/note/`,
            'ResumeNote',
            'PATCH',
            { comment: text },
            'PatchedResumeNote',
          ),
          (data) => data.comment,
        );
      },
      cityOptions: missing('A05', 'Клиентский справочник городов не описан.'),
      statusCounts: missing(
        'A04',
        'Счётчики статусов по полной выборке не описаны.',
      ),
    },
    notifications: {
      counts: async () =>
        map(
          await get<DTO.ResumeNewCounts>(
            '/api/v1/client/resumes/new-counts/',
            'ResumeNewCounts',
          ),
          (data) => ({
            asOf: data.as_of,
            sources: data.sources.map((s) => ({
              source: knownSource(s.source),
              count: s.new_count,
              cities: s.cities.map((c) => ({
                city: c.residence_city,
                count: c.new_count,
              })),
            })),
          }),
        ),
      acknowledge: async (source, asOf) =>
        map(
          await send<DTO.ResumeCountsCheckpoint>(
            '/api/v1/client/resumes/new-counts/ack/',
            'ResumeCountsCheckpoint',
            'POST',
            { source: apiSource(source), as_of: asOf },
            'ResumeCountsAck',
          ),
          () => undefined,
        ),
      list: missing('A13', 'Endpoint ленты уведомлений отсутствует.'),
      markRead: missing(
        'A13',
        'Прочтение отдельного уведомления не равно ack источника.',
      ),
      scheduleCallback: missing(
        'A22',
        'Напоминание о перезвоне не описано в текущем API.',
      ),
    },
    subscriptions: {
      list: async () => {
        const result = await loadCurrentUser();
        if (result.kind !== 'ok') {
          return result;
        }

        return ok(mapActiveSubscriptions(result.data.active_subscriptions));
      },
    },
    moderation: {
      summary: missing(
        'A19',
        'Сводные счётчики очереди и календарь статистики не подтверждены.',
      ),
      previewPurge: missing(
        'A16',
        'Предварительный состав и токен подтверждения очистки не описаны.',
      ),
      list: async (q) => {
        if (q.source) {
          return unavailable('A17', 'Фильтр source очереди не описан.');
        }
        if (q.skipped === true) {
          return unavailable('A11', 'Выборка пропущенных не описана.');
        }
        return map(
          await get<DTO.PaginatedResumeReadList>(
            '/api/v1/admin/resumes/',
            'PaginatedResumeReadList',
            {
              accepted: q.accepted,
              filled: q.filled,
              is_trash: q.isTrash,
              page: q.page,
              page_size: q.pageSize,
            },
          ),
          (d) => page(d, candidate),
        );
      },
      detail: missing(
        'A06',
        'Endpoint полной карточки сотрудника отсутствует.',
      ),
      review: missing(
        'A06/A12',
        'Карточка модерации с версией решения и проверкой дубля не подтверждена сервером.',
      ),
      approve: async (id, phone) =>
        map(
          await send<DTO.ResumeRead>(
            `/api/v1/admin/resumes/${id}/approve/`,
            'ResumeRead',
            'POST',
            { phone },
            'ResumeApprove',
          ),
          candidate,
        ),
      reject: async (id) => {
        const result = await send<DTO.ResumeRead>(
          `/api/v1/admin/resumes/${id}/trash/`,
          'ResumeRead',
          'POST',
        );
        return result.kind === 'ok' ? ok(undefined) : result;
      },
      skip: missing('A11', 'Пропуск не описан серверным контрактом.'),
      purge: missing(
        'A16',
        'Параметры и предварительный счётчик purge не подтверждены.',
      ),
    },
    import: {
      preview: missing('A08', 'Предпросмотр без записи в базу отсутствует.'),
      importResume: async (input) => {
        if (!('source' in input) || !('externalId' in input)) {
          return unavailable(
            'A08',
            'Подтверждение предпросмотра не описано; нужен source и external_id.',
          );
        }
        return map(
          await send<DTO.ResumeRead>(
            '/api/v1/admin/resumes/import/',
            'ResumeRead',
            'POST',
            {
              source: apiSource(input.source),
              external_id: input.externalId,
              phone: input.phone,
            },
            'ResumeImport',
          ),
          (data) => ({ kind: 'created' as const, candidate: candidate(data) }),
        );
      },
      createManual: async (input) => {
        if (input.source === 'manual') {
          return unavailable(
            'A08',
            'Источник manual не входит в ResumeCreate; укажите work или robotaua.',
          );
        }
        return map(
          await send<DTO.ResumeRead>(
            '/api/v1/admin/resumes/',
            'ResumeRead',
            'POST',
            {
              source: apiSource(input.source),
              full_name: input.fullName,
              job_title: input.jobTitle,
              phone: input.phone,
              age: input.age,
              residence_city: input.city,
              work_locations: input.workLocations,
              work_experience: input.experience,
              education: input.education,
            },
            'ResumeCreate',
          ),
          candidate,
        );
      },
    },
    cities: {
      search: async () => ok([]),
      list: async (q) =>
        map(
          await get<DTO.PaginatedCityReadList>(
            '/api/v1/admin/cities/',
            'PaginatedCityReadList',
            {
              page: q.page,
              page_size: q.pageSize,
            },
          ),
          (d) => page(d, city),
        ),
      detail: async (id) =>
        map(
          await get<DTO.CityRead>(`/api/v1/admin/cities/${id}/`, 'CityRead'),
          city,
        ),
      create: async (input: CityInput) => {
        const name = input.name.trim();
        if (!name) {
          return {
            kind: 'error',
            code: 'validation',
            message: 'Укажите название города',
            fields: { name: 'Обязательное поле' },
          };
        }

        const body = cityBody({
          name,
          sources: {
            work: {
              externalId: input.sources?.work?.externalId ?? '',
              ageFrom: input.sources?.work?.ageFrom ?? null,
              ageTo: input.sources?.work?.ageTo ?? null,
              enabled: input.sources?.work?.enabled ?? false,
            },
            robotaua: {
              externalId: input.sources?.robotaua?.externalId ?? '',
              ageFrom: input.sources?.robotaua?.ageFrom ?? null,
              ageTo: input.sources?.robotaua?.ageTo ?? null,
              enabled: input.sources?.robotaua?.enabled ?? false,
            },
          },
        });

        return map(
          await send<DTO.CityRead>(
            '/api/v1/admin/cities/',
            'CityRead',
            'POST',
            body,
            'CityWrite',
          ),
          city,
        );
      },
      update: async (id, input) =>
        map(
          await send<DTO.CityRead>(
            `/api/v1/admin/cities/${id}/`,
            'CityRead',
            'PATCH',
            cityBody(input),
            'PatchedCityWrite',
          ),
          city,
        ),
      remove: missing(
        'A09',
        'Удаление города не описано в API (нужен DELETE /api/v1/admin/cities/{id}/).',
      ),
    },
    accounts: {
      summary: missing('A02', 'Сводка аккаунтов не описана.'),
      list: missing('A02', 'Endpoint аккаунтов отсутствует.'),
      create: missing('A02', 'Создание аккаунта не описано.'),
    },
    statistics: {
      read: async (q) => {
        if (
          !Number.isFinite(Date.parse(q.startAt)) ||
          !Number.isFinite(Date.parse(q.endAt)) ||
          Date.parse(q.startAt) >= Date.parse(q.endAt)
        ) {
          return {
            kind: 'error',
            code: 'validation',
            message: 'Нужен корректный явный интервал.',
          };
        }
        return map(
          await get<DTO.ResumeStatistics>(
            '/api/v1/admin/resumes/statistics/',
            'ResumeStatistics',
            {
              source: q.source === 'all' ? 'all' : apiSource(q.source),
              start_at: q.startAt,
              end_at: q.endAt,
            },
          ),
          (d) => ({
            source: d.source === 'all' ? 'all' : knownSource(d.source),
            startAt: d.start_at,
            endAt: d.end_at,
            manual: d.manually_approved,
            automatic: d.automatically_approved,
            pending: d.pending_approval,
            total: d.total_approved,
          }),
        );
      },
    },
    audit: {
      employees: missing('A14', 'Справочник сотрудников ещё не описан.'),
      summary: missing(
        'A14',
        'Сводка активности и статус доставки ещё не описаны.',
      ),
      list: async (q) => {
        const SUPPORTED_EVENTS = [
          'resume.created',
          'resume.imported',
          'resume.pending_deleted',
          'resume.approved',
          'resume.rejected',
          'resume.trashed',
          'city.created',
          'city.updated',
        ];
        const hasUnsupportedFilter =
          q.system || (q.event && !SUPPORTED_EVENTS.includes(q.event));
        if (hasUnsupportedFilter) {
          return unavailable('A14', 'Этот фильтр журнала ещё не описан в API.');
        }
        return map(
          await get<DTO.PaginatedAdminAuditLogList>(
            '/api/v1/admin/audit-logs/',
            'PaginatedAdminAuditLogList',
            {
              page: q.page,
              page_size: q.pageSize,
              start_at: q.startAt,
              end_at: q.endAt,
              event: q.event,
              object_type: q.objectType,
              object_id: q.objectId,
              user_id: q.userId,
              username: q.username,
              request_id: q.requestId,
            },
          ),
          (d) =>
            page(d, (row) => ({
              id: row.id,
              occurredAt: row.occurred_at,
              user: row.user,
              event: row.event,
              objectType: row.object_type,
              objectId: row.object_id,
              requestId: row.request_id,
              body: row.body,
            })),
        );
      },
    },
  };
}
