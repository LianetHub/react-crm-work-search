// Generated from scripts/contracts/openapi.json; do not edit.
// SHA256: fdcfb215ab0d3d8c65fc6e704736b8e5254d7f7c0842bb485b9ac2105d80fb34
export type ActiveSubscription = {
  id: number;
  source: Source45dEnum;
  /** Format: date-time */
  starts_at: string;
  /** Format: date-time */
  ends_at: string;
  /** Format: date-time */
  created_at: string;
};
export type ActiveSubscriptionRequest = {
  source: Source45dEnumRequest;
  /** Format: date-time */
  starts_at: string;
  /** Format: date-time */
  ends_at: string;
};
export type AdminAuditLog = {
  id: number;
  /** Format: date-time */
  occurred_at: string;
  user: AdminAuditLogUser;
  event: string;
  object_type: string;
  object_id: number;
  request_id: string;
  body: unknown;
};
export type AdminAuditLogRequest = Record<string, unknown>;
export type AdminAuditLogDetailError = { detail: string };
export type AdminAuditLogDetailErrorRequest = { detail: string };
export type AdminAuditLogUser = { id: number; username: string };
export type AdminAuditLogUserRequest = { id: number; username: string };
export type AdminUser = {
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  email?: string | string;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  active_subscriptions: Array<ActiveSubscription>;
};
export type AdminUserRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  email?: string | string;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
};
export type AdminUserCreate = {
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string | string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  groups?: Array<number>;
  user_permissions?: Array<number>;
  /** Format: date-time */
  date_joined: string;
  /** Format: date-time */
  last_login: string | null;
};
export type AdminUserCreateRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string | string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  groups?: Array<number>;
  user_permissions?: Array<number>;
  password: string;
};
export type AdminUserDetail = {
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  email?: string | string;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  active_subscriptions: Array<ActiveSubscription>;
};
export type AdminUserDetailRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  email?: string | string;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
};
export type AdminUserGroups = { admins: AdminUserPage; users: AdminUserPage };
export type AdminUserGroupsRequest = {
  admins: AdminUserPageRequest;
  users: AdminUserPageRequest;
};
export type AdminUserManage = {
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string | string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  groups?: Array<number>;
  user_permissions?: Array<number>;
  /** Format: date-time */
  date_joined: string;
  /** Format: date-time */
  last_login: string | null;
};
export type AdminUserManageRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string | string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  groups?: Array<number>;
  user_permissions?: Array<number>;
};
export type AdminUserPage = {
  count: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
  /** Format: uri */
  next: string | null;
  /** Format: uri */
  previous: string | null;
  results: Array<AdminUser>;
};
export type AdminUserPageRequest = {
  count: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
  /** Format: uri */
  next: string | null;
  /** Format: uri */
  previous: string | null;
  results: Array<AdminUserRequest>;
};
export type AdminUserPassword = Record<string, unknown>;
export type AdminUserPasswordRequest = { password: string };
export type CallNotification = {
  resume_id: number;
  full_name: string | null;
  job_title: string | null;
  /** Format: date-time */
  call_at: string;
};
export type CallNotificationRequest = Record<string, unknown>;
export type CallRead = {
  /** Format: date-time */
  call_at: string | null;
  call_reminder_read: boolean;
};
export type CallReadRequest = {
  /** Format: date-time */
  call_at: string | null;
};
export type CallWrite = {
  /** Format: date-time */
  call_at: string | null;
};
export type CallWriteRequest = {
  /** Format: date-time */
  call_at: string | null;
};
export type CityNotFound = { detail: string };
export type CityNotFoundRequest = { detail: string };
export type CityRead = {
  id: number;
  name: string;
  work_ua_id: string;
  work_ua_age_from: number | null;
  work_ua_age_to: number | null;
  work_ua_enabled: boolean;
  work_ua_remote: boolean;
  robota_ua_id: string;
  robota_ua_age_from: number | null;
  robota_ua_age_to: number | null;
  robota_ua_enabled: boolean;
  robota_ua_remote: boolean;
  /** Format: date-time */
  work_ua_processed_at: string | null;
  /** Format: date-time */
  robota_ua_processed_at: string | null;
};
export type CityReadRequest = Record<string, unknown>;
export type CityWrite = {
  name: string;
  work_ua_id?: string;
  work_ua_age_from?: number | null;
  work_ua_age_to?: number | null;
  work_ua_enabled?: boolean;
  work_ua_remote?: boolean;
  robota_ua_id?: string;
  robota_ua_age_from?: number | null;
  robota_ua_age_to?: number | null;
  robota_ua_enabled?: boolean;
  robota_ua_remote?: boolean;
};
export type CityWriteRequest = {
  name: string;
  work_ua_id?: string;
  work_ua_age_from?: number | null;
  work_ua_age_to?: number | null;
  work_ua_enabled?: boolean;
  work_ua_remote?: boolean;
  robota_ua_id?: string;
  robota_ua_age_from?: number | null;
  robota_ua_age_to?: number | null;
  robota_ua_enabled?: boolean;
  robota_ua_remote?: boolean;
};
export type ClientCity = {
  /** ID города в нашей базе. */
  id: number;
  name: string;
  /** ID города на соответствующем сайте. */
  source_id: string;
};
export type ClientCityRequest = {
  /** ID города в нашей базе. */
  id: number;
  name: string;
  /** ID города на соответствующем сайте. */
  source_id: string;
};
export type ClientCityGroups = {
  work_ua: ClientCityPage;
  robota_ua: ClientCityPage;
};
export type ClientCityGroupsRequest = {
  work_ua: ClientCityPageRequest;
  robota_ua: ClientCityPageRequest;
};
export type ClientCityPage = {
  count: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
  /** Format: uri */
  next: string | null;
  /** Format: uri */
  previous: string | null;
  results: Array<ClientCity>;
};
export type ClientCityPageRequest = {
  count: number;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
  /** Format: uri */
  next: string | null;
  /** Format: uri */
  previous: string | null;
  results: Array<ClientCityRequest>;
};
export type ClientPersonalNote = {
  comment: string | null;
  status: (StatusEnum | NullEnum) | null;
  /** Format: date-time */
  call_at: string | null;
  call_reminder_read: boolean;
};
export type ClientPersonalNoteRequest = Record<string, unknown>;
export type ClientResumeDuplicate = { id: number; source: Source49cEnum };
export type ClientResumeDuplicateRequest = {
  id: number;
  source: Source49cEnumRequest;
};
export type ClientResumeDuplicates = {
  external_id: Array<ClientResumeDuplicate>;
  same_source_phone: Array<ClientResumeDuplicate>;
  other_source_phone: Array<ClientResumeDuplicate>;
};
export type ClientResumeDuplicatesRequest = {
  external_id: Array<ClientResumeDuplicateRequest>;
  same_source_phone: Array<ClientResumeDuplicateRequest>;
  other_source_phone: Array<ClientResumeDuplicateRequest>;
};
export type ClientResumeRead = {
  id: number;
  source: Source373Enum;
  external_id: string;
  full_name: string | null;
  job_title: string | null;
  age: number | null;
  gender: (GenderEnum | NullEnum) | null;
  /** URL загруженной фотографии или фотографии из источника. Format: uri */
  photo_url: string | null;
  phone: string | null;
  residence_city: string | null;
  /** ID нашего города, в выдаче которого найдено резюме, или null. */
  search_city_id: number | null;
  work_locations: string | null;
  work_experience: string | null;
  education: string | null;
  is_trash: boolean;
  /** Format: date-time */
  created_at: string;
  /** Format: date-time */
  filled_at: string | null;
  /** Format: date-time */
  claimed_at: string | null;
  /** Format: date-time */
  accepted_at: string | null;
  /** Дата публикации резюме для сортировки. Format: date-time */
  visible_at: string;
  /** Личные данные текущего пользователя или null. */
  note: ClientPersonalNote | null;
  /** Другие доступные резюме с совпадающим телефоном из Work.ua и Robota.ua. */
  duplicates: ClientResumeDuplicates;
};
export type ClientResumeReadRequest = Record<string, unknown>;
export type CurrentUser = {
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string | string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Format: date-time */
  date_joined?: string;
  /** Format: date-time */
  last_login?: string | null;
  groups: Array<string>;
  user_permissions: Array<string>;
  active_subscriptions: Array<ActiveSubscription>;
};
export type CurrentUserRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  first_name?: string;
  last_name?: string;
  email?: string | string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Format: date-time */
  date_joined?: string;
  /** Format: date-time */
  last_login?: string | null;
};
export type GenderEnum = 'male' | 'female';
export type GenderEnumRequest = 'male' | 'female';
export type ImportedResumeConflict = { detail: string };
export type ImportedResumeConflictRequest = { detail: string };
export type ImportedResumeNotFound = { detail: string };
export type ImportedResumeNotFoundRequest = { detail: string };
export type ImportedResumeSourceError = { detail: string };
export type ImportedResumeSourceErrorRequest = { detail: string };
export type Login = Record<string, unknown>;
export type LoginRequest = { username: string; password: string };
export type NullEnum = null;
export type NullEnumRequest = null;
export type PaginatedAdminAuditLogList = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<AdminAuditLog>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PaginatedAdminAuditLogListRequest = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<AdminAuditLogRequest>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PaginatedCallNotificationList = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<CallNotification>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PaginatedCallNotificationListRequest = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<CallNotificationRequest>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PaginatedCityReadList = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<CityRead>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PaginatedCityReadListRequest = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<CityReadRequest>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PaginatedClientResumeReadList = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<ClientResumeRead>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PaginatedClientResumeReadListRequest = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<ClientResumeReadRequest>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PaginatedResumeReadList = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<ResumeRead>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PaginatedResumeReadListRequest = {
  count: number;
  /** Format: uri */
  next?: string | null;
  /** Format: uri */
  previous?: string | null;
  results: Array<ResumeReadRequest>;
  total_pages: number;
  current_page: number;
  page_size: number;
  items_on_page: number;
};
export type PatchedAdminUserManage = {
  id?: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string | string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  groups?: Array<number>;
  user_permissions?: Array<number>;
  /** Format: date-time */
  date_joined?: string;
  /** Format: date-time */
  last_login?: string | null;
};
export type PatchedAdminUserManageRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username?: string;
  first_name?: string;
  last_name?: string;
  email?: string | string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  groups?: Array<number>;
  user_permissions?: Array<number>;
};
export type PatchedCityWrite = {
  name?: string;
  work_ua_id?: string;
  work_ua_age_from?: number | null;
  work_ua_age_to?: number | null;
  work_ua_enabled?: boolean;
  work_ua_remote?: boolean;
  robota_ua_id?: string;
  robota_ua_age_from?: number | null;
  robota_ua_age_to?: number | null;
  robota_ua_enabled?: boolean;
  robota_ua_remote?: boolean;
};
export type PatchedCityWriteRequest = {
  name?: string;
  work_ua_id?: string;
  work_ua_age_from?: number | null;
  work_ua_age_to?: number | null;
  work_ua_enabled?: boolean;
  work_ua_remote?: boolean;
  robota_ua_id?: string;
  robota_ua_age_from?: number | null;
  robota_ua_age_to?: number | null;
  robota_ua_enabled?: boolean;
  robota_ua_remote?: boolean;
};
export type PatchedResumeNote = {
  /** Полный текст личной заметки. */
  comment?: string;
};
export type PatchedResumeNoteRequest = {
  /** Полный текст личной заметки. */
  comment?: string;
};
export type PatchedResumeStatus = {
  /** Передайте null, чтобы сбросить статус.

* `new` - Новый
* `viewed` - Просмотрен
* `no_answer` - Недозвон
* `callback` - Перезвон
* `call` - Созвон
* `considering` - Думает
* `waiting` - Ожидание
* `interview` - Интервью
* `no_show` - Неявка
* `rescheduled` - Перенос
* `polygraph` - Полиграф
* `screening` - Проверка
* `approved` - Одобрен
* `reserve` - Резерв
* `offer` - Оффер
* `hired` - Принят
* `internship` - Стажировка
* `working` - Работает
* `rejected` - Отклонён
* `declined` - Отказался
* `blacklist` - Чёрный список
* `wrong_number` - Неправильный номер
* `not_relevant` - Неактуально
* `dismissed` - Уволен
* `archived` - Архив */
  status?: (StatusEnum | NullEnum) | null;
};
export type PatchedResumeStatusRequest = {
  /** Передайте null, чтобы сбросить статус.

* `new` - Новый
* `viewed` - Просмотрен
* `no_answer` - Недозвон
* `callback` - Перезвон
* `call` - Созвон
* `considering` - Думает
* `waiting` - Ожидание
* `interview` - Интервью
* `no_show` - Неявка
* `rescheduled` - Перенос
* `polygraph` - Полиграф
* `screening` - Проверка
* `approved` - Одобрен
* `reserve` - Резерв
* `offer` - Оффер
* `hired` - Принят
* `internship` - Стажировка
* `working` - Работает
* `rejected` - Отклонён
* `declined` - Отказался
* `blacklist` - Чёрный список
* `wrong_number` - Неправильный номер
* `not_relevant` - Неактуально
* `dismissed` - Уволен
* `archived` - Архив */
  status?: (StatusEnumRequest | NullEnumRequest) | null;
};
export type PatchedResumeUpdate = {
  source?: Source373Enum;
  external_id?: string;
  full_name?: string | null;
  job_title?: string | null;
  age?: number | null;
  gender?: (GenderEnum | NullEnum) | null;
  photo_url?: (string | string) | null;
  /** Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data. Format: binary */
  photo?: File | null;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone?: string | null;
  residence_city?: string | null;
  /** ID города из GET /api/v1/cities/. */
  search_city_id?: number;
  work_locations?: string | null;
  work_experience?: string | null;
  education?: string | null;
  is_trash?: boolean;
  /** Format: date-time */
  created_at?: string;
  /** Format: date-time */
  filled_at?: string | null;
  /** Format: date-time */
  claimed_at?: string | null;
  /** Format: date-time */
  accepted_at?: string | null;
};
export type PatchedResumeUpdateRequest = {
  source?: Source373EnumRequest;
  external_id?: string;
  full_name?: string | null;
  job_title?: string | null;
  age?: number | null;
  gender?: (GenderEnumRequest | NullEnumRequest) | null;
  photo_url?: (string | string) | null;
  /** Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data. Format: binary */
  photo?: File | null;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone?: string | null;
  residence_city?: string | null;
  /** ID города из GET /api/v1/cities/. */
  search_city_id?: number;
  work_locations?: string | null;
  work_experience?: string | null;
  education?: string | null;
  is_trash?: boolean;
  /** Format: date-time */
  created_at?: string;
  /** Format: date-time */
  filled_at?: string | null;
  /** Format: date-time */
  claimed_at?: string | null;
  /** Format: date-time */
  accepted_at?: string | null;
};
export type ResumeApprove = {
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  /** Пол кандидата: male, female или null, если не указан.

* `male` - Мужской
* `female` - Женский */
  gender?: (GenderEnum | NullEnum) | null;
  /** Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data. Format: binary */
  photo?: File;
};
export type ResumeApproveRequest = {
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  /** Пол кандидата: male, female или null, если не указан.

* `male` - Мужской
* `female` - Женский */
  gender?: (GenderEnumRequest | NullEnumRequest) | null;
  /** Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data. Format: binary */
  photo?: File;
};
export type ResumeCityCount = {
  residence_city: string | null;
  new_count: number;
};
export type ResumeCityCountRequest = {
  residence_city: string | null;
  new_count: number;
};
export type ResumeCityStatistics = {
  /** Записи без другого резюме с тем же external_id у того же источника. */
  new_count: number;
  /** Записи с другим резюме с тем же external_id у того же источника. */
  duplicate_count: number;
  /** Резюме, одобренные вручную за период. */
  manually_approved: number;
  /** Автоматически одобренные повторные резюме за период. */
  automatically_approved: number;
  /** Созданные за период резюме без одобрения. */
  pending_approval: number;
  /** Ручные и автоматические одобрения в сумме. */
  total_approved: number;
  /** ID города поиска. */
  id: number;
  /** Название города. */
  name: string;
};
export type ResumeCityStatisticsRequest = {
  /** Записи без другого резюме с тем же external_id у того же источника. */
  new_count: number;
  /** Записи с другим резюме с тем же external_id у того же источника. */
  duplicate_count: number;
  /** Резюме, одобренные вручную за период. */
  manually_approved: number;
  /** Автоматически одобренные повторные резюме за период. */
  automatically_approved: number;
  /** Созданные за период резюме без одобрения. */
  pending_approval: number;
  /** Ручные и автоматические одобрения в сумме. */
  total_approved: number;
  /** ID города поиска. */
  id: number;
  /** Название города. */
  name: string;
};
export type ResumeCountsAck = {
  source: Source45dEnum;
  /** Format: date-time */
  as_of: string;
};
export type ResumeCountsAckRequest = {
  source: Source45dEnumRequest;
  /** Format: date-time */
  as_of: string;
};
export type ResumeCountsCheckpoint = {
  source: Source45dEnum;
  /** Format: date-time */
  seen_through_at: string;
};
export type ResumeCountsCheckpointRequest = {
  source: Source45dEnumRequest;
  /** Format: date-time */
  seen_through_at: string;
};
export type ResumeCreate = {
  source: Source49cEnum;
  full_name: string;
  job_title: string;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  age?: number | null;
  residence_city?: string | null;
  /** ID города из GET /api/v1/cities/. */
  search_city_id: number;
  work_locations?: string | null;
  work_experience?: string | null;
  education?: string | null;
};
export type ResumeCreateRequest = {
  source: Source49cEnumRequest;
  full_name: string;
  job_title: string;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  age?: number | null;
  residence_city?: string | null;
  /** ID города из GET /api/v1/cities/. */
  search_city_id: number;
  work_locations?: string | null;
  work_experience?: string | null;
  education?: string | null;
};
export type ResumeImport = {
  source: Source49cEnum;
  external_id: string;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  /** ID города из GET /api/v1/cities/. */
  search_city_id: number;
};
export type ResumeImportRequest = {
  source: Source49cEnumRequest;
  external_id: string;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  /** ID города из GET /api/v1/cities/. */
  search_city_id: number;
};
export type ResumeNewCounts = {
  /** Format: date-time */
  as_of: string;
  sources: Array<ResumeSourceCount>;
};
export type ResumeNewCountsRequest = {
  /** Format: date-time */
  as_of: string;
  sources: Array<ResumeSourceCountRequest>;
};
export type ResumeNotFound = { detail: string };
export type ResumeNotFoundRequest = { detail: string };
export type ResumeNote = {
  /** Полный текст личной заметки. */
  comment: string;
};
export type ResumeNoteRequest = {
  /** Полный текст личной заметки. */
  comment: string;
};
export type ResumeNoteDetail = { detail: string };
export type ResumeNoteDetailRequest = { detail: string };
export type ResumeNoteValidationErrors = { comment: Array<string> };
export type ResumeNoteValidationErrorsRequest = { comment: Array<string> };
export type ResumePageNotFound = { detail: string };
export type ResumePageNotFoundRequest = { detail: string };
export type ResumePurge = {
  /** Один или оба источника: work_ua, robota_ua. */
  source: Array<Source49cEnum>;
  /** Начало периода включительно, ISO 8601. Без поля удаляются все неодобренные резюме. Format: date-time */
  created_from?: string;
};
export type ResumePurgeRequest = {
  /** Один или оба источника: work_ua, robota_ua. */
  source: Array<Source49cEnumRequest>;
  /** Начало периода включительно, ISO 8601. Без поля удаляются все неодобренные резюме. Format: date-time */
  created_from?: string;
};
export type ResumePurgeResult = {
  source: Array<Source49cEnum>;
  /** Format: date-time */
  created_from: string | null;
  /** Format: date-time */
  created_until: string;
  deleted: number;
};
export type ResumePurgeResultRequest = {
  source: Array<Source49cEnumRequest>;
  /** Format: date-time */
  created_from: string | null;
  /** Format: date-time */
  created_until: string;
  deleted: number;
};
export type ResumeRead = {
  id: number;
  source: Source373Enum;
  external_id: string;
  full_name: string | null;
  job_title: string | null;
  age: number | null;
  gender: (GenderEnum | NullEnum) | null;
  /** URL загруженной фотографии или фотографии из источника. Format: uri */
  photo_url: string | null;
  phone: string | null;
  residence_city: string | null;
  /** ID нашего города, в выдаче которого найдено резюме, или null. */
  search_city_id: number | null;
  work_locations: string | null;
  work_experience: string | null;
  education: string | null;
  is_trash: boolean;
  /** Format: date-time */
  created_at: string;
  /** Format: date-time */
  filled_at: string | null;
  /** Format: date-time */
  claimed_at: string | null;
  /** Format: date-time */
  accepted_at: string | null;
};
export type ResumeReadRequest = Record<string, unknown>;
export type ResumeRejectConflict = { detail: string };
export type ResumeRejectConflictRequest = { detail: string };
export type ResumeSourceCount = {
  source: Source45dEnum;
  new_count: number;
  cities: Array<ResumeCityCount>;
};
export type ResumeSourceCountRequest = {
  source: Source45dEnumRequest;
  new_count: number;
  cities: Array<ResumeCityCountRequest>;
};
export type ResumeSourceStatistics = {
  /** Записи без другого резюме с тем же external_id у того же источника. */
  new_count: number;
  /** Записи с другим резюме с тем же external_id у того же источника. */
  duplicate_count: number;
  /** Резюме, одобренные вручную за период. */
  manually_approved: number;
  /** Автоматически одобренные повторные резюме за период. */
  automatically_approved: number;
  /** Созданные за период резюме без одобрения. */
  pending_approval: number;
  /** Ручные и автоматические одобрения в сумме. */
  total_approved: number;
  source: Source45dEnum;
  /** Статистика активных городов источника. */
  cities: Array<ResumeCityStatistics>;
};
export type ResumeSourceStatisticsRequest = {
  /** Записи без другого резюме с тем же external_id у того же источника. */
  new_count: number;
  /** Записи с другим резюме с тем же external_id у того же источника. */
  duplicate_count: number;
  /** Резюме, одобренные вручную за период. */
  manually_approved: number;
  /** Автоматически одобренные повторные резюме за период. */
  automatically_approved: number;
  /** Созданные за период резюме без одобрения. */
  pending_approval: number;
  /** Ручные и автоматические одобрения в сумме. */
  total_approved: number;
  source: Source45dEnumRequest;
  /** Статистика активных городов источника. */
  cities: Array<ResumeCityStatisticsRequest>;
};
export type ResumeStatistics = {
  /** Записи без другого резюме с тем же external_id у того же источника. */
  new_count: number;
  /** Записи с другим резюме с тем же external_id у того же источника. */
  duplicate_count: number;
  /** Резюме, одобренные вручную за период. */
  manually_approved: number;
  /** Автоматически одобренные повторные резюме за период. */
  automatically_approved: number;
  /** Созданные за период резюме без одобрения. */
  pending_approval: number;
  /** Ручные и автоматические одобрения в сумме. */
  total_approved: number;
  source: ResumeStatisticsSourceEnum;
  /** Format: date-time */
  start_at: string;
  /** Format: date-time */
  end_at: string;
  /** Статистика по источникам и их активным городам. */
  sources: Array<ResumeSourceStatistics>;
};
export type ResumeStatisticsRequest = {
  /** Записи без другого резюме с тем же external_id у того же источника. */
  new_count: number;
  /** Записи с другим резюме с тем же external_id у того же источника. */
  duplicate_count: number;
  /** Резюме, одобренные вручную за период. */
  manually_approved: number;
  /** Автоматически одобренные повторные резюме за период. */
  automatically_approved: number;
  /** Созданные за период резюме без одобрения. */
  pending_approval: number;
  /** Ручные и автоматические одобрения в сумме. */
  total_approved: number;
  source: ResumeStatisticsSourceEnumRequest;
  /** Format: date-time */
  start_at: string;
  /** Format: date-time */
  end_at: string;
  /** Статистика по источникам и их активным городам. */
  sources: Array<ResumeSourceStatisticsRequest>;
};
export type ResumeStatisticsSourceEnum = 'all' | 'work_ua' | 'robota_ua';
export type ResumeStatisticsSourceEnumRequest = 'all' | 'work_ua' | 'robota_ua';
export type ResumeStatus = {
  /** Передайте null, чтобы сбросить статус.

* `new` - Новый
* `viewed` - Просмотрен
* `no_answer` - Недозвон
* `callback` - Перезвон
* `call` - Созвон
* `considering` - Думает
* `waiting` - Ожидание
* `interview` - Интервью
* `no_show` - Неявка
* `rescheduled` - Перенос
* `polygraph` - Полиграф
* `screening` - Проверка
* `approved` - Одобрен
* `reserve` - Резерв
* `offer` - Оффер
* `hired` - Принят
* `internship` - Стажировка
* `working` - Работает
* `rejected` - Отклонён
* `declined` - Отказался
* `blacklist` - Чёрный список
* `wrong_number` - Неправильный номер
* `not_relevant` - Неактуально
* `dismissed` - Уволен
* `archived` - Архив */
  status: (StatusEnum | NullEnum) | null;
};
export type ResumeStatusRequest = {
  /** Передайте null, чтобы сбросить статус.

* `new` - Новый
* `viewed` - Просмотрен
* `no_answer` - Недозвон
* `callback` - Перезвон
* `call` - Созвон
* `considering` - Думает
* `waiting` - Ожидание
* `interview` - Интервью
* `no_show` - Неявка
* `rescheduled` - Перенос
* `polygraph` - Полиграф
* `screening` - Проверка
* `approved` - Одобрен
* `reserve` - Резерв
* `offer` - Оффер
* `hired` - Принят
* `internship` - Стажировка
* `working` - Работает
* `rejected` - Отклонён
* `declined` - Отказался
* `blacklist` - Чёрный список
* `wrong_number` - Неправильный номер
* `not_relevant` - Неактуально
* `dismissed` - Уволен
* `archived` - Архив */
  status: (StatusEnumRequest | NullEnumRequest) | null;
};
export type ResumeStatusValidationErrors = { status: Array<string> };
export type ResumeStatusValidationErrorsRequest = { status: Array<string> };
export type ResumeTrashConflict = { detail: string };
export type ResumeTrashConflictRequest = { detail: string };
export type Source373Enum = 'work_ua' | 'robota_ua' | 'manual';
export type Source373EnumRequest = 'work_ua' | 'robota_ua' | 'manual';
export type Source45dEnum = 'work_ua' | 'robota_ua';
export type Source45dEnumRequest = 'work_ua' | 'robota_ua';
export type Source49cEnum = 'work_ua' | 'robota_ua';
export type Source49cEnumRequest = 'work_ua' | 'robota_ua';
export type StatusEnum =
  | 'new'
  | 'viewed'
  | 'no_answer'
  | 'callback'
  | 'call'
  | 'considering'
  | 'waiting'
  | 'interview'
  | 'no_show'
  | 'rescheduled'
  | 'polygraph'
  | 'screening'
  | 'approved'
  | 'reserve'
  | 'offer'
  | 'hired'
  | 'internship'
  | 'working'
  | 'rejected'
  | 'declined'
  | 'blacklist'
  | 'wrong_number'
  | 'not_relevant'
  | 'dismissed'
  | 'archived';
export type StatusEnumRequest =
  | 'new'
  | 'viewed'
  | 'no_answer'
  | 'callback'
  | 'call'
  | 'considering'
  | 'waiting'
  | 'interview'
  | 'no_show'
  | 'rescheduled'
  | 'polygraph'
  | 'screening'
  | 'approved'
  | 'reserve'
  | 'offer'
  | 'hired'
  | 'internship'
  | 'working'
  | 'rejected'
  | 'declined'
  | 'blacklist'
  | 'wrong_number'
  | 'not_relevant'
  | 'dismissed'
  | 'archived';
export type TokenPairResponse = { access: string; refresh: string };
export type TokenPairResponseRequest = { access: string; refresh: string };
export type TokenRefreshRequest = { refresh: string };
export type TokenRefreshRequestRequest = { refresh: string };
export type TokenRefreshResponse = { access: string };
export type TokenRefreshResponseRequest = { access: string };
export type TokenVerify = Record<string, unknown>;
export type TokenVerifyRequest = { token: string };
export interface Operations {
  admin_audit_logs_list: {
    input: {
      query?: {
        /** Format: date-time */
        end_at?: string;
        event?:
          | 'resume.created'
          | 'resume.imported'
          | 'resume.pending_deleted'
          | 'resume.approved'
          | 'resume.updated'
          | 'resume.rejected'
          | 'resume.trashed'
          | 'user.created'
          | 'user.updated'
          | 'user.password_changed'
          | 'city.created'
          | 'city.updated';
        object_id?: number;
        object_type?: 'resume' | 'resume_collection' | 'city' | 'user';
        page?: number;
        page_size?: number;
        request_id?: string;
        /** Format: date-time */
        start_at?: string;
        user_id?: number;
        username?: string;
      };
    };
    response: PaginatedAdminAuditLogList;
    responses: {
      '200': PaginatedAdminAuditLogList;
      '400': { [key: string]: Array<string> };
      '401': AdminAuditLogDetailError;
      '403': AdminAuditLogDetailError;
      '404': AdminAuditLogDetailError;
    };
  };
  admin_cities_list: {
    input: { query?: { page?: number; page_size?: number } };
    response: PaginatedCityReadList;
    responses: {
      '200': PaginatedCityReadList;
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  admin_cities_create: {
    input: { body: CityWriteRequest };
    response: CityRead;
    responses: {
      '201': CityRead;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
    };
  };
  admin_cities_retrieve: {
    input: { path: { id: number } };
    response: CityRead;
    responses: {
      '200': CityRead;
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': CityNotFound;
    };
  };
  admin_cities_partial_update: {
    input: { path: { id: number }; body?: PatchedCityWriteRequest };
    response: CityRead;
    responses: {
      '200': CityRead;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': CityNotFound;
    };
  };
  admin_resumes_list: {
    input: {
      query?: {
        accepted?: boolean;
        city_id?: Array<number>;
        filled?: boolean;
        is_trash?: boolean;
        page?: number;
        page_size?: number;
      };
    };
    response: PaginatedResumeReadList;
    responses: {
      '200': PaginatedResumeReadList;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': ResumePageNotFound;
    };
  };
  admin_resumes_create: {
    input: { body: ResumeCreateRequest };
    response: ResumeRead;
    responses: {
      '201': ResumeRead;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
    };
  };
  admin_resumes_retrieve: {
    input: { path: { id: number } };
    response: ResumeRead;
    responses: {
      '200': ResumeRead;
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': ResumeNotFound;
    };
  };
  admin_resumes_partial_update: {
    input: { path: { id: number }; body?: PatchedResumeUpdateRequest };
    response: ResumeRead;
    responses: {
      '200': ResumeRead;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': ResumeNotFound;
    };
  };
  admin_resumes_destroy: {
    input: { path: { id: number } };
    response: undefined;
    responses: {
      '204': undefined;
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': ResumeNotFound;
      '409': ResumeRejectConflict;
    };
  };
  admin_resumes_approve_create: {
    input: { path: { id: number }; body: ResumeApproveRequest };
    response: ResumeRead;
    responses: {
      '200': ResumeRead;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': ResumeNotFound;
    };
  };
  admin_resumes_trash_create: {
    input: { path: { id: number } };
    response: ResumeRead;
    responses: {
      '200': ResumeRead;
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': ResumeNotFound;
      '409': ResumeTrashConflict;
    };
  };
  admin_resumes_import_create: {
    input: { body: ResumeImportRequest };
    response: ResumeRead;
    responses: {
      '201': ResumeRead;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': ImportedResumeNotFound;
      '409': ImportedResumeConflict;
      '502': ImportedResumeSourceError;
    };
  };
  admin_resumes_purge_destroy: {
    input: { body: ResumePurgeRequest };
    response: ResumePurgeResult;
    responses: {
      '200': ResumePurgeResult;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
    };
  };
  admin_resumes_statistics_retrieve: {
    input: {
      query: {
        /** Format: date-time */
        end_at: string;
        source?: 'all' | 'work_ua' | 'robota_ua';
        /** Format: date-time */
        start_at: string;
      };
    };
    response: ResumeStatistics;
    responses: {
      '200': ResumeStatistics;
      '400': { [key: string]: Array<string> };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
    };
  };
  admin_users_list: {
    input: {
      query?: { admins_page?: number; page_size?: number; users_page?: number };
    };
    response: AdminUserGroups;
    responses: {
      '200': AdminUserGroups;
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  admin_users_create: {
    input: { body: AdminUserCreateRequest };
    response: AdminUserManage;
    responses: {
      '201': AdminUserManage;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
    };
  };
  admin_users_retrieve: {
    input: { path: { id: number } };
    response: AdminUserDetail;
    responses: {
      '200': AdminUserDetail;
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  admin_users_partial_update: {
    input: { path: { id: number }; body?: PatchedAdminUserManageRequest };
    response: AdminUserManage;
    responses: {
      '200': AdminUserManage;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  admin_users_password_create: {
    input: { path: { id: number }; body: AdminUserPasswordRequest };
    response: undefined;
    responses: {
      '204': undefined;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '403': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  cities_retrieve: {
    input: {
      query?: {
        page_size?: number;
        robota_ua_page?: number;
        work_ua_page?: number;
      };
    };
    response: ClientCityGroups;
    responses: {
      '200': ClientCityGroups;
      '401': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  client_notifications_list: {
    input: { query?: { page?: number; page_size?: number } };
    response: PaginatedCallNotificationList;
    responses: {
      '200': PaginatedCallNotificationList;
      '401': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  client_resumes_list: {
    input: {
      query?: {
        age_from?: number;
        age_to?: number;
        city_id?: Array<number>;
        /** Format: date-time */
        end_at?: string;
        gender?: 'male' | 'female';
        has_note?: boolean;
        ordering?: 'newest' | 'oldest';
        page?: number;
        page_size?: number;
        source?: Array<'work_ua' | 'robota_ua'>;
        /** Format: date-time */
        start_at?: string;
        status?: Array<
          | 'new'
          | 'viewed'
          | 'no_answer'
          | 'callback'
          | 'call'
          | 'considering'
          | 'waiting'
          | 'interview'
          | 'no_show'
          | 'rescheduled'
          | 'polygraph'
          | 'screening'
          | 'approved'
          | 'reserve'
          | 'offer'
          | 'hired'
          | 'internship'
          | 'working'
          | 'rejected'
          | 'declined'
          | 'blacklist'
          | 'wrong_number'
          | 'not_relevant'
          | 'dismissed'
          | 'archived'
        >;
      };
    };
    response: PaginatedClientResumeReadList;
    responses: {
      '200': PaginatedClientResumeReadList;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  client_resumes_retrieve: {
    input: { path: { id: number } };
    response: ClientResumeRead;
    responses: {
      '200': ClientResumeRead;
      '401': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  client_resumes_call_retrieve: {
    input: { path: { id: number } };
    response: CallRead;
    responses: {
      '200': CallRead;
      '401': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  client_resumes_call_update: {
    input: { path: { id: number }; body: CallWriteRequest };
    response: CallRead;
    responses: {
      '200': CallRead;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  client_resumes_call_reminder_read_create: {
    input: { path: { id: number } };
    response: CallRead;
    responses: {
      '200': CallRead;
      '401': { detail: string; [key: string]: unknown };
      '404': { detail: string; [key: string]: unknown };
    };
  };
  client_resumes_note_retrieve: {
    input: { path: { id: number } };
    response: ResumeNote;
    responses: {
      '200': ResumeNote;
      '401': ResumeNoteDetail;
      '404': ResumeNoteDetail;
    };
  };
  client_resumes_note_partial_update: {
    input: { path: { id: number }; body?: PatchedResumeNoteRequest };
    response: ResumeNote;
    responses: {
      '200': ResumeNote;
      '400': ResumeNoteValidationErrors;
      '401': ResumeNoteDetail;
      '404': ResumeNoteDetail;
    };
  };
  client_resumes_note_destroy: {
    input: { path: { id: number } };
    response: undefined;
    responses: {
      '204': undefined;
      '401': ResumeNoteDetail;
      '404': ResumeNoteDetail;
    };
  };
  client_resumes_status_retrieve: {
    input: { path: { id: number } };
    response: ResumeStatus;
    responses: {
      '200': ResumeStatus;
      '401': ResumeNoteDetail;
      '404': ResumeNoteDetail;
    };
  };
  client_resumes_status_partial_update: {
    input: { path: { id: number }; body?: PatchedResumeStatusRequest };
    response: ResumeStatus;
    responses: {
      '200': ResumeStatus;
      '400': ResumeStatusValidationErrors;
      '401': ResumeNoteDetail;
      '404': ResumeNoteDetail;
    };
  };
  client_resumes_new_counts_retrieve: {
    input: Record<string, never>;
    response: ResumeNewCounts;
    responses: {
      '200': ResumeNewCounts;
      '401': { detail: string; [key: string]: unknown };
    };
  };
  client_resumes_new_counts_ack_create: {
    input: { body: ResumeCountsAckRequest };
    response: ResumeCountsCheckpoint;
    responses: {
      '200': ResumeCountsCheckpoint;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
    };
  };
  token_create: {
    input: { body: LoginRequest };
    response: TokenPairResponse;
    responses: {
      '200': TokenPairResponse;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
    };
  };
  token_refresh_create: {
    input: { body: TokenRefreshRequestRequest };
    response: TokenRefreshResponse;
    responses: {
      '200': TokenRefreshResponse;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
    };
  };
  token_verify_create: {
    input: { body: TokenVerifyRequest };
    response: Record<string, unknown>;
    responses: {
      '200': Record<string, unknown>;
      '400': { [key: string]: unknown };
      '401': { detail: string; [key: string]: unknown };
    };
  };
  users_me_retrieve: {
    input: Record<string, never>;
    response: CurrentUser;
    responses: {
      '200': CurrentUser;
      '401': { detail: string; [key: string]: unknown };
    };
  };
}
