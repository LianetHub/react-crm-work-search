// Generated from scripts/contracts/openapi.json; do not edit.
// SHA256: 78e24dfefd182dde99c2cdc171241a5af9e5e92b749918e408dadc4531f683a1
export type ActiveSubscription = {
  /** ID подписки в базе сервиса. */
  id: number;
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source45dEnum;
  /** Начало действия подписки включительно. Format: date-time */
  starts_at: string;
  /** Окончание действия подписки; эта граница не включается. Format: date-time */
  ends_at: string;
  /** Дата и время создания записи. Format: date-time */
  created_at: string;
};
export type ActiveSubscriptionRequest = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source45dEnumRequest;
  /** Начало действия подписки включительно. Format: date-time */
  starts_at: string;
  /** Окончание действия подписки; эта граница не включается. Format: date-time */
  ends_at: string;
};
export type AdminAuditLog = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Дата и время административного действия. Format: date-time */
  occurred_at: string;
  /** Сотрудник, выполнивший административное действие. */
  user: AdminAuditLogUser;
  /** Код административного действия. */
  event: string;
  /** Тип объекта, над которым выполнено действие. */
  object_type: string;
  /** ID объекта, над которым выполнено действие. */
  object_id: number;
  /** Идентификатор API-запроса из заголовка X-Request-ID. */
  request_id: string;
  /** Безопасные данные действия с замаскированной личной информацией. */
  body: unknown;
};
export type AdminAuditLogRequest = Record<string, unknown>;
export type AdminAuditLogDetailError = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type AdminAuditLogDetailErrorRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type AdminAuditLogUser = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Логин пользователя. */
  username: string;
};
export type AdminAuditLogUserRequest = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Логин пользователя. */
  username: string;
};
export type AdminCityGroups = {
  /** Страница городов и настроек Work.ua; присутствует, если источник выбран. */
  work_ua?: AdminCitySourcePage;
  /** Страница городов и настроек Robota.ua; присутствует, если источник выбран. */
  robota_ua?: AdminCitySourcePage;
};
export type AdminCityGroupsRequest = {
  /** Страница городов и настроек Work.ua; присутствует, если источник выбран. */
  work_ua?: AdminCitySourcePageRequest;
  /** Страница городов и настроек Robota.ua; присутствует, если источник выбран. */
  robota_ua?: AdminCitySourcePageRequest;
};
export type AdminCitySource = {
  /** ID города в нашей базе; одинаковый для обоих источников. */
  id: number;
  /** Название города в нашей базе. */
  name: string;
  /** Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников. */
  is_hidden: boolean;
  /** ID города на выбранном сайте; пустая строка означает, что он не указан. */
  source_id: string;
  /** Нижняя возрастная граница поиска для источника; null означает, что она не задана. */
  age_from: number | null;
  /** Верхняя возрастная граница поиска для источника; null означает, что она не задана. */
  age_to: number | null;
  /** Включена ли обработка города для этого источника. */
  enabled: boolean;
  /** Признак удалённой работы в настройках города для выбранного источника. */
  remote: boolean;
  /** Время последнего взятия города обработчиком этого источника; не подтверждает успешное завершение. null — город ещё не брался. Format: date-time */
  processed_at: string | null;
  /** Количество заполненных неодобренных резюме вне корзины для этого города поиска и источника. */
  pending_resumes_count: number;
};
export type AdminCitySourceRequest = {
  /** ID города в нашей базе; одинаковый для обоих источников. */
  id: number;
  /** Название города в нашей базе. */
  name: string;
  /** Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников. */
  is_hidden: boolean;
  /** ID города на выбранном сайте; пустая строка означает, что он не указан. */
  source_id: string;
  /** Нижняя возрастная граница поиска для источника; null означает, что она не задана. */
  age_from: number | null;
  /** Верхняя возрастная граница поиска для источника; null означает, что она не задана. */
  age_to: number | null;
  /** Включена ли обработка города для этого источника. */
  enabled: boolean;
  /** Признак удалённой работы в настройках города для выбранного источника. */
  remote: boolean;
  /** Время последнего взятия города обработчиком этого источника; не подтверждает успешное завершение. null — город ещё не брался. Format: date-time */
  processed_at: string | null;
  /** Количество заполненных неодобренных резюме вне корзины для этого города поиска и источника. */
  pending_resumes_count: number;
};
export type AdminCitySourcePage = {
  /** Общее количество городов в группе, на всех страницах. */
  count: number;
  /** Общее количество страниц в группе. */
  total_pages: number;
  /** Номер текущей страницы этой группы. */
  current_page: number;
  /** Размер страницы этой группы; по умолчанию 9, максимум 100. */
  page_size: number;
  /** Количество городов на текущей странице. */
  items_on_page: number;
  /** Ссылка на следующую страницу группы или null, если её нет. Format: uri */
  next: string | null;
  /** Ссылка на предыдущую страницу группы или null, если её нет. Format: uri */
  previous: string | null;
  /** Города и настройки текущего источника на этой странице. */
  results: Array<AdminCitySource>;
};
export type AdminCitySourcePageRequest = {
  /** Общее количество городов в группе, на всех страницах. */
  count: number;
  /** Общее количество страниц в группе. */
  total_pages: number;
  /** Номер текущей страницы этой группы. */
  current_page: number;
  /** Размер страницы этой группы; по умолчанию 9, максимум 100. */
  page_size: number;
  /** Количество городов на текущей странице. */
  items_on_page: number;
  /** Ссылка на следующую страницу группы или null, если её нет. Format: uri */
  next: string | null;
  /** Ссылка на предыдущую страницу группы или null, если её нет. Format: uri */
  previous: string | null;
  /** Города и настройки текущего источника на этой странице. */
  results: Array<AdminCitySourceRequest>;
};
export type AdminUser = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Действующие подписки пользователя на источники резюме. */
  active_subscriptions: Array<ActiveSubscription>;
};
export type AdminUserRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
};
export type AdminUserCreate = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Имя пользователя. */
  first_name?: string;
  /** Фамилия пользователя. */
  last_name?: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Группы пользователя: ID в административном API, названия в профиле текущего пользователя. */
  groups?: Array<number>;
  /** Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя. */
  user_permissions?: Array<number>;
  /** Дата и время создания аккаунта. Format: date-time */
  date_joined: string;
  /** Дата и время последнего входа или null, если вход не записан. Format: date-time */
  last_login: string | null;
};
export type AdminUserCreateRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Имя пользователя. */
  first_name?: string;
  /** Фамилия пользователя. */
  last_name?: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Группы пользователя: ID в административном API, названия в профиле текущего пользователя. */
  groups?: Array<number>;
  /** Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя. */
  user_permissions?: Array<number>;
  /** Пароль пользователя. */
  password: string;
};
export type AdminUserDetail = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Действующие подписки пользователя на источники резюме. */
  active_subscriptions: Array<ActiveSubscription>;
};
export type AdminUserDetailRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
};
export type AdminUserGroups = {
  /** Страница пользователей с правами сотрудника или суперпользователя. */
  admins: AdminUserPage;
  /** Страница остальных пользователей. */
  users: AdminUserPage;
};
export type AdminUserGroupsRequest = {
  /** Страница пользователей с правами сотрудника или суперпользователя. */
  admins: AdminUserPageRequest;
  /** Страница остальных пользователей. */
  users: AdminUserPageRequest;
};
export type AdminUserManage = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Имя пользователя. */
  first_name?: string;
  /** Фамилия пользователя. */
  last_name?: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Группы пользователя: ID в административном API, названия в профиле текущего пользователя. */
  groups?: Array<number>;
  /** Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя. */
  user_permissions?: Array<number>;
  /** Дата и время создания аккаунта. Format: date-time */
  date_joined: string;
  /** Дата и время последнего входа или null, если вход не записан. Format: date-time */
  last_login: string | null;
};
export type AdminUserManageRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Имя пользователя. */
  first_name?: string;
  /** Фамилия пользователя. */
  last_name?: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Группы пользователя: ID в административном API, названия в профиле текущего пользователя. */
  groups?: Array<number>;
  /** Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя. */
  user_permissions?: Array<number>;
};
export type AdminUserPage = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous: string | null;
  /** Записи на текущей странице. */
  results: Array<AdminUser>;
};
export type AdminUserPageRequest = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous: string | null;
  /** Записи на текущей странице. */
  results: Array<AdminUserRequest>;
};
export type AdminUserPassword = Record<string, unknown>;
export type AdminUserPasswordRequest = {
  /** Пароль пользователя. */
  password: string;
};
export type CallNotification = {
  /** ID резюме в базе сервиса. */
  resume_id: number;
  /** Имя кандидата; null, если не указано. */
  full_name: string | null;
  /** Желаемая должность кандидата; null, если не указана. */
  job_title: string | null;
  /** Дата и время личного созвона; null означает, что созвон не назначен или удаляется. Format: date-time */
  call_at: string;
};
export type CallNotificationRequest = Record<string, unknown>;
export type CallRead = {
  /** Дата и время личного созвона; null означает, что созвон не назначен или удаляется. Format: date-time */
  call_at: string | null;
  /** Прочитано ли личное напоминание о созвоне. */
  call_reminder_read: boolean;
};
export type CallReadRequest = {
  /** Дата и время личного созвона; null означает, что созвон не назначен или удаляется. Format: date-time */
  call_at: string | null;
};
export type CallWrite = {
  /** Дата и время личного созвона; null означает, что созвон не назначен или удаляется. Format: date-time */
  call_at: string | null;
};
export type CallWriteRequest = {
  /** Дата и время личного созвона; null означает, что созвон не назначен или удаляется. Format: date-time */
  call_at: string | null;
};
export type CityNotFound = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type CityNotFoundRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type CityRead = {
  /** ID города в нашей базе. */
  id: number;
  /** Название города в нашей базе; обязательное непустое поле. */
  name: string;
  /** Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников. */
  is_hidden: boolean;
  /** ID города на сайте Work.ua; пустая строка означает, что он не указан. */
  work_ua_id: string;
  /** Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана. */
  work_ua_age_from: number | null;
  /** Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана. */
  work_ua_age_to: number | null;
  /** Включена ли обработка города для Work.ua; по умолчанию true. */
  work_ua_enabled: boolean;
  /** Признак удалённой работы в настройках города для Work.ua; по умолчанию false. */
  work_ua_remote: boolean;
  /** ID города на сайте Robota.ua; пустая строка означает, что он не указан. */
  robota_ua_id: string;
  /** Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана. */
  robota_ua_age_from: number | null;
  /** Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана. */
  robota_ua_age_to: number | null;
  /** Включена ли обработка города для Robota.ua; по умолчанию true. */
  robota_ua_enabled: boolean;
  /** Признак удалённой работы в настройках города для Robota.ua; по умолчанию false. */
  robota_ua_remote: boolean;
  /** Время последнего взятия города обработчиком Work.ua; не подтверждает успех. null — город ещё не брался. Format: date-time */
  work_ua_processed_at: string | null;
  /** Время последнего взятия города обработчиком Robota.ua; не подтверждает успех. null — город ещё не брался. Format: date-time */
  robota_ua_processed_at: string | null;
};
export type CityReadRequest = Record<string, unknown>;
export type CityWrite = {
  /** Название города в нашей базе; обязательное непустое поле. */
  name: string;
  /** Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников. */
  is_hidden?: boolean;
  /** ID города на сайте Work.ua; пустая строка означает, что он не указан. */
  work_ua_id?: string;
  /** Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана. */
  work_ua_age_from?: number | null;
  /** Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана. */
  work_ua_age_to?: number | null;
  /** Включена ли обработка города для Work.ua; по умолчанию true. */
  work_ua_enabled?: boolean;
  /** Признак удалённой работы в настройках города для Work.ua; по умолчанию false. */
  work_ua_remote?: boolean;
  /** ID города на сайте Robota.ua; пустая строка означает, что он не указан. */
  robota_ua_id?: string;
  /** Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана. */
  robota_ua_age_from?: number | null;
  /** Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана. */
  robota_ua_age_to?: number | null;
  /** Включена ли обработка города для Robota.ua; по умолчанию true. */
  robota_ua_enabled?: boolean;
  /** Признак удалённой работы в настройках города для Robota.ua; по умолчанию false. */
  robota_ua_remote?: boolean;
};
export type CityWriteRequest = {
  /** Название города в нашей базе; обязательное непустое поле. */
  name: string;
  /** Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников. */
  is_hidden?: boolean;
  /** ID города на сайте Work.ua; пустая строка означает, что он не указан. */
  work_ua_id?: string;
  /** Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана. */
  work_ua_age_from?: number | null;
  /** Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана. */
  work_ua_age_to?: number | null;
  /** Включена ли обработка города для Work.ua; по умолчанию true. */
  work_ua_enabled?: boolean;
  /** Признак удалённой работы в настройках города для Work.ua; по умолчанию false. */
  work_ua_remote?: boolean;
  /** ID города на сайте Robota.ua; пустая строка означает, что он не указан. */
  robota_ua_id?: string;
  /** Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана. */
  robota_ua_age_from?: number | null;
  /** Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана. */
  robota_ua_age_to?: number | null;
  /** Включена ли обработка города для Robota.ua; по умолчанию true. */
  robota_ua_enabled?: boolean;
  /** Признак удалённой работы в настройках города для Robota.ua; по умолчанию false. */
  robota_ua_remote?: boolean;
};
export type ClientCity = {
  /** ID города в нашей базе. */
  id: number;
  /** Название города. */
  name: string;
  /** ID города на соответствующем сайте. */
  source_id: string;
};
export type ClientCityRequest = {
  /** ID города в нашей базе. */
  id: number;
  /** Название города. */
  name: string;
  /** ID города на соответствующем сайте. */
  source_id: string;
};
export type ClientCityGroups = {
  /** Страница городов источника Work.ua. */
  work_ua: ClientCityPage;
  /** Страница городов источника Robota.ua. */
  robota_ua: ClientCityPage;
};
export type ClientCityGroupsRequest = {
  /** Страница городов источника Work.ua. */
  work_ua: ClientCityPageRequest;
  /** Страница городов источника Robota.ua. */
  robota_ua: ClientCityPageRequest;
};
export type ClientCityPage = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous: string | null;
  /** Записи на текущей странице. */
  results: Array<ClientCity>;
};
export type ClientCityPageRequest = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous: string | null;
  /** Записи на текущей странице. */
  results: Array<ClientCityRequest>;
};
export type ClientPersonalNote = {
  /** Текст личной заметки пользователя к резюме. */
  comment: string | null;
  /** Личный статус пользователя для резюме. */
  status: StatusEnum;
  /** Время последней установки статуса текущим пользователем; null, если оно неизвестно или статус не устанавливался. Format: date-time */
  status_changed_at: string | null;
  /** Дата и время личного созвона; null означает, что созвон не назначен или удаляется. Format: date-time */
  call_at: string | null;
  /** Прочитано ли личное напоминание о созвоне. */
  call_reminder_read: boolean;
};
export type ClientPersonalNoteRequest = Record<string, unknown>;
export type ClientResumeDuplicate = {
  /** ID совпадающей записи резюме в базе сервиса. */
  id: number;
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source49cEnum;
};
export type ClientResumeDuplicateRequest = {
  /** ID совпадающей записи резюме в базе сервиса. */
  id: number;
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source49cEnumRequest;
};
export type ClientResumeDuplicates = {
  /** Доступные записи с тем же внешним ID в том же источнике. */
  external_id: Array<ClientResumeDuplicate>;
  /** Доступные резюме того же источника с совпадающим телефоном. */
  same_source_phone: Array<ClientResumeDuplicate>;
  /** Доступные резюме другого источника с совпадающим телефоном. */
  other_source_phone: Array<ClientResumeDuplicate>;
};
export type ClientResumeDuplicatesRequest = {
  /** Доступные записи с тем же внешним ID в том же источнике. */
  external_id: Array<ClientResumeDuplicateRequest>;
  /** Доступные резюме того же источника с совпадающим телефоном. */
  same_source_phone: Array<ClientResumeDuplicateRequest>;
  /** Доступные резюме другого источника с совпадающим телефоном. */
  other_source_phone: Array<ClientResumeDuplicateRequest>;
};
export type ClientResumeRead = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source373Enum;
  /** Идентификатор резюме на сайте-источнике. */
  external_id: string;
  /** Имя кандидата; null, если не указано. */
  full_name: string | null;
  /** Желаемая должность кандидата; null, если не указана. */
  job_title: string | null;
  /** Возраст кандидата в годах; null, если не указан. */
  age: number | null;
  /** Пол кандидата: male, female или null, если не указан. */
  gender: (GenderEnum | NullEnum) | null;
  /** URL загруженной фотографии или фотографии из источника. Format: uri */
  photo_url: string | null;
  /** Телефон кандидата; null, если он не указан. */
  phone: string | null;
  /** Текстовый город проживания кандидата; может отсутствовать. */
  residence_city: string | null;
  /** ID нашего города, в выдаче которого найдено резюме, или null. */
  search_city_id: number | null;
  /** Желаемые места работы кандидата; null, если не указаны. */
  work_locations: string | null;
  /** Текст опыта работы кандидата; null, если не указан. */
  work_experience: string | null;
  /** Текст об образовании кандидата; null, если не указан. */
  education: string | null;
  /** Находится ли резюме в корзине. */
  is_trash: boolean;
  /** Дата и время создания записи. Format: date-time */
  created_at: string;
  /** Время заполнения резюме обработчиком; null, если оно ещё не заполнено. Format: date-time */
  filled_at: string | null;
  /** Время взятия резюме в обработку; null, если оно ещё не бралось. Format: date-time */
  claimed_at: string | null;
  /** Время одобрения и публикации резюме; null, если оно не одобрено. Format: date-time */
  accepted_at: string | null;
  /** Дата публикации резюме для сортировки. Format: date-time */
  visible_at: string;
  /** Личные данные текущего пользователя; для нового контакта статус new. */
  note: ClientPersonalNote;
  /** Другие доступные резюме с совпадающим телефоном из Work.ua и Robota.ua. */
  duplicates: ClientResumeDuplicates;
};
export type ClientResumeReadRequest = Record<string, unknown>;
export type CurrentUser = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Имя пользователя. */
  first_name?: string;
  /** Фамилия пользователя. */
  last_name?: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Дата и время создания аккаунта. Format: date-time */
  date_joined?: string;
  /** Дата и время последнего входа или null, если вход не записан. Format: date-time */
  last_login?: string | null;
  /** Группы пользователя: ID в административном API, названия в профиле текущего пользователя. */
  groups: Array<string>;
  /** Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя. */
  user_permissions: Array<string>;
  /** Действующие подписки пользователя на источники резюме. */
  active_subscriptions: Array<ActiveSubscription>;
};
export type CurrentUserRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username: string;
  /** Имя пользователя. */
  first_name?: string;
  /** Фамилия пользователя. */
  last_name?: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Дата и время создания аккаунта. Format: date-time */
  date_joined?: string;
  /** Дата и время последнего входа или null, если вход не записан. Format: date-time */
  last_login?: string | null;
};
export type GenderEnum = 'male' | 'female';
export type GenderEnumRequest = 'male' | 'female';
export type ImportedResumeConflict = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ImportedResumeConflictRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ImportedResumeNotFound = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ImportedResumeNotFoundRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ImportedResumeSourceError = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ImportedResumeSourceErrorRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type Login = Record<string, unknown>;
export type LoginRequest = {
  /** Логин пользователя. */
  username: string;
  /** Пароль пользователя. */
  password: string;
};
export type NullEnum = null;
export type NullEnumRequest = null;
export type PaginatedAdminAuditLogList = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<AdminAuditLog>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedAdminAuditLogListRequest = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<AdminAuditLogRequest>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedCallNotificationList = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<CallNotification>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedCallNotificationListRequest = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<CallNotificationRequest>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedClientResumeReadList = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<ClientResumeRead>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedClientResumeReadListRequest = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<ClientResumeReadRequest>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedParserInstanceStatusList = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<ParserInstanceStatus>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedParserInstanceStatusListRequest = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<ParserInstanceStatusRequest>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedResumeReadList = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<ResumeRead>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedResumeReadListRequest = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<ResumeReadRequest>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedRobotaAccountList = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<RobotaAccount>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedRobotaAccountListRequest = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<RobotaAccountRequest>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedScheduledCallList = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<ScheduledCall>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type PaginatedScheduledCallListRequest = {
  /** Общее количество записей во всех страницах списка. */
  count: number;
  /** Ссылка на следующую страницу или null, если её нет. Format: uri */
  next?: string | null;
  /** Ссылка на предыдущую страницу или null, если её нет. Format: uri */
  previous?: string | null;
  /** Записи на текущей странице. */
  results: Array<ScheduledCallRequest>;
  /** Общее количество страниц списка. */
  total_pages: number;
  /** Номер текущей страницы. */
  current_page: number;
  /** Размер страницы: по умолчанию 9, максимум 100 записей. */
  page_size: number;
  /** Количество записей на текущей странице. */
  items_on_page: number;
};
export type ParserErrorAccountCounts = {
  /** Число событий ошибок в этой группе. */
  count: number;
  /** Количество событий по каждому встретившемуся коду. */
  by_category: { [key: string]: number };
  /** ID аккаунта Robota.ua, если сохранён в событии. */
  account_id: number | null;
  /** Логин аккаунта Robota.ua из события. */
  account_username: string | null;
};
export type ParserErrorAccountCountsRequest = {
  /** Число событий ошибок в этой группе. */
  count: number;
  /** Количество событий по каждому встретившемуся коду. */
  by_category: { [key: string]: number };
  /** ID аккаунта Robota.ua, если сохранён в событии. */
  account_id: number | null;
  /** Логин аккаунта Robota.ua из события. */
  account_username: string | null;
};
export type ParserErrorCityCounts = {
  /** Число событий ошибок в этой группе. */
  count: number;
  /** Количество событий по каждому встретившемуся коду. */
  by_category: { [key: string]: number };
  /** ID города поиска в нашей базе, если определён. */
  city_id: number | null;
  /** Город в данных источника, если наш ID не определён. */
  source_city: string | null;
  /** Название города из нашего справочника, если известно. */
  name: string | null;
};
export type ParserErrorCityCountsRequest = {
  /** Число событий ошибок в этой группе. */
  count: number;
  /** Количество событий по каждому встретившемуся коду. */
  by_category: { [key: string]: number };
  /** ID города поиска в нашей базе, если определён. */
  city_id: number | null;
  /** Город в данных источника, если наш ID не определён. */
  source_city: string | null;
  /** Название города из нашего справочника, если известно. */
  name: string | null;
};
export type ParserErrorSourceCounts = {
  /** Число событий ошибок в этой группе. */
  count: number;
  /** Количество событий по каждому встретившемуся коду. */
  by_category: { [key: string]: number };
  /** Источник этой группы.

* `work_ua` - work_ua
* `robota_ua` - robota_ua */
  source: Source49cEnum;
  /** Количество событий по выбранным типам парсеров. */
  by_parser_type: { [key: string]: number };
  /** Разбивка по городам, указанным в событиях. */
  cities: Array<ParserErrorCityCounts>;
  /** Разбивка по аккаунтам Robota.ua. У Work.ua массив пустой. */
  accounts: Array<ParserErrorAccountCounts>;
};
export type ParserErrorSourceCountsRequest = {
  /** Число событий ошибок в этой группе. */
  count: number;
  /** Количество событий по каждому встретившемуся коду. */
  by_category: { [key: string]: number };
  /** Источник этой группы.

* `work_ua` - work_ua
* `robota_ua` - robota_ua */
  source: Source49cEnumRequest;
  /** Количество событий по выбранным типам парсеров. */
  by_parser_type: { [key: string]: number };
  /** Разбивка по городам, указанным в событиях. */
  cities: Array<ParserErrorCityCountsRequest>;
  /** Разбивка по аккаунтам Robota.ua. У Work.ua массив пустой. */
  accounts: Array<ParserErrorAccountCountsRequest>;
};
export type ParserErrorStatistics = {
  /** Число событий ошибок в этой группе. */
  count: number;
  /** Количество событий по каждому встретившемуся коду. */
  by_category: { [key: string]: number };
  /** Запрошенное начало периода включительно, UTC. Format: date-time */
  start_at: string;
  /** Запрошенный конец периода исключительно, UTC. Format: date-time */
  end_at: string;
  /** По одной записи на выбранный источник. */
  sources: Array<ParserErrorSourceCounts>;
};
export type ParserErrorStatisticsRequest = {
  /** Число событий ошибок в этой группе. */
  count: number;
  /** Количество событий по каждому встретившемуся коду. */
  by_category: { [key: string]: number };
  /** Запрошенное начало периода включительно, UTC. Format: date-time */
  start_at: string;
  /** Запрошенный конец периода исключительно, UTC. Format: date-time */
  end_at: string;
  /** По одной записи на выбранный источник. */
  sources: Array<ParserErrorSourceCountsRequest>;
};
export type ParserInstance = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** PID запущенного процесса. Может измениться при перезапуске. */
  pid: number | null;
  /** Сайт, с которым работает парсер.

* `work_ua` - Work.ua
* `robota_ua` - Robota.ua */
  source: Source45dEnum;
  /** Тип парсера. `city` — города, `resume` — резюме.

* `city` - Города
* `resume` - Резюме */
  parser_type: ParserTypeEnum;
  /** Время последнего сигнала. В ответе на запуск равно null. Format: date-time */
  last_heartbeat_at: string | null;
};
export type ParserInstanceRequest = Record<string, unknown>;
export type ParserInstanceCreate = {
  /** Сайт, с которым работает парсер.

* `work_ua` - Work.ua
* `robota_ua` - Robota.ua */
  source: Source45dEnum;
  /** Тип парсера. `city` — города, `resume` — резюме.

* `city` - Города
* `resume` - Резюме */
  parser_type: ParserTypeEnum;
};
export type ParserInstanceCreateRequest = {
  /** Сайт, с которым работает парсер.

* `work_ua` - Work.ua
* `robota_ua` - Robota.ua */
  source: Source45dEnumRequest;
  /** Тип парсера. `city` — города, `resume` — резюме.

* `city` - Города
* `resume` - Резюме */
  parser_type: ParserTypeEnumRequest;
};
export type ParserInstanceError = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ParserInstanceErrorRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ParserInstanceStatus = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** PID запущенного процесса. Может измениться при перезапуске. */
  pid: number | null;
  /** Сайт, с которым работает парсер.

* `work_ua` - Work.ua
* `robota_ua` - Robota.ua */
  source: Source45dEnum;
  /** Тип парсера. `city` — города, `resume` — резюме.

* `city` - Города
* `resume` - Резюме */
  parser_type: ParserTypeEnum;
  /** Время последнего сигнала или null до первого сигнала. Format: date-time */
  last_heartbeat_at: string | null;
  /** Время запуска текущего процесса, если известно. Format: date-time */
  started_at: string | null;
  /** Состояние процесса в момент запроса. */
  status: ParserInstanceStatusEnum;
};
export type ParserInstanceStatusRequest = Record<string, unknown>;
export type ParserInstanceStatusEnum =
  | 'starting'
  | 'running'
  | 'unresponsive'
  | 'stopped'
  | 'unknown';
export type ParserInstanceStatusEnumRequest =
  | 'starting'
  | 'running'
  | 'unresponsive'
  | 'stopped'
  | 'unknown';
export type ParserTypeEnum = 'city' | 'resume';
export type ParserTypeEnumRequest = 'city' | 'resume';
export type PatchedAdminUserManage = {
  /** Идентификатор записи в базе сервиса. */
  id?: number;
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username?: string;
  /** Имя пользователя. */
  first_name?: string;
  /** Фамилия пользователя. */
  last_name?: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Группы пользователя: ID в административном API, названия в профиле текущего пользователя. */
  groups?: Array<number>;
  /** Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя. */
  user_permissions?: Array<number>;
  /** Дата и время создания аккаунта. Format: date-time */
  date_joined?: string;
  /** Дата и время последнего входа или null, если вход не записан. Format: date-time */
  last_login?: string | null;
};
export type PatchedAdminUserManageRequest = {
  /** Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_. */
  username?: string;
  /** Имя пользователя. */
  first_name?: string;
  /** Фамилия пользователя. */
  last_name?: string;
  /** Контакт пользователя в Telegram; пустая строка означает, что он не указан. */
  telegram?: string;
  /** Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи. */
  is_active?: boolean;
  /** Отметьте, если пользователь может входить в административную часть сайта. */
  is_staff?: boolean;
  /** Указывает, что пользователь имеет все права без явного их назначения. */
  is_superuser?: boolean;
  /** Группы пользователя: ID в административном API, названия в профиле текущего пользователя. */
  groups?: Array<number>;
  /** Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя. */
  user_permissions?: Array<number>;
};
export type PatchedCityWrite = {
  /** Название города в нашей базе; обязательное непустое поле. */
  name?: string;
  /** Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников. */
  is_hidden?: boolean;
  /** ID города на сайте Work.ua; пустая строка означает, что он не указан. */
  work_ua_id?: string;
  /** Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана. */
  work_ua_age_from?: number | null;
  /** Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана. */
  work_ua_age_to?: number | null;
  /** Включена ли обработка города для Work.ua; по умолчанию true. */
  work_ua_enabled?: boolean;
  /** Признак удалённой работы в настройках города для Work.ua; по умолчанию false. */
  work_ua_remote?: boolean;
  /** ID города на сайте Robota.ua; пустая строка означает, что он не указан. */
  robota_ua_id?: string;
  /** Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана. */
  robota_ua_age_from?: number | null;
  /** Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана. */
  robota_ua_age_to?: number | null;
  /** Включена ли обработка города для Robota.ua; по умолчанию true. */
  robota_ua_enabled?: boolean;
  /** Признак удалённой работы в настройках города для Robota.ua; по умолчанию false. */
  robota_ua_remote?: boolean;
};
export type PatchedCityWriteRequest = {
  /** Название города в нашей базе; обязательное непустое поле. */
  name?: string;
  /** Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников. */
  is_hidden?: boolean;
  /** ID города на сайте Work.ua; пустая строка означает, что он не указан. */
  work_ua_id?: string;
  /** Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана. */
  work_ua_age_from?: number | null;
  /** Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана. */
  work_ua_age_to?: number | null;
  /** Включена ли обработка города для Work.ua; по умолчанию true. */
  work_ua_enabled?: boolean;
  /** Признак удалённой работы в настройках города для Work.ua; по умолчанию false. */
  work_ua_remote?: boolean;
  /** ID города на сайте Robota.ua; пустая строка означает, что он не указан. */
  robota_ua_id?: string;
  /** Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана. */
  robota_ua_age_from?: number | null;
  /** Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана. */
  robota_ua_age_to?: number | null;
  /** Включена ли обработка города для Robota.ua; по умолчанию true. */
  robota_ua_enabled?: boolean;
  /** Признак удалённой работы в настройках города для Robota.ua; по умолчанию false. */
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
  /** Передайте null, чтобы вернуть статус Новый.

* `new` - Новый
* `no_answer` - Недозвон
* `callback` - Перезвон (думает)
* `interview` - Приглашён на собеседование
* `rejected` - Отказ
* `blacklist` - Чёрный список
* `wrong_number` - Неправильный номер
* `not_relevant` - Неактуально */
  status?: (StatusEnum | NullEnum) | null;
};
export type PatchedResumeStatusRequest = {
  /** Передайте null, чтобы вернуть статус Новый.

* `new` - Новый
* `no_answer` - Недозвон
* `callback` - Перезвон (думает)
* `interview` - Приглашён на собеседование
* `rejected` - Отказ
* `blacklist` - Чёрный список
* `wrong_number` - Неправильный номер
* `not_relevant` - Неактуально */
  status?: (StatusEnumRequest | NullEnumRequest) | null;
};
export type PatchedResumeUpdate = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source?: Source373Enum;
  /** Идентификатор резюме на сайте-источнике. */
  external_id?: string;
  /** Имя кандидата; null, если не указано. */
  full_name?: string | null;
  /** Желаемая должность кандидата; null, если не указана. */
  job_title?: string | null;
  /** Возраст кандидата в годах; null, если не указан. */
  age?: number | null;
  /** Пол кандидата: male, female или null, если не указан. */
  gender?: (GenderEnum | NullEnum) | null;
  /** Ссылка на фотографию из источника; null, если она не указана. */
  photo_url?: (string | string) | null;
  /** Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data. Format: binary */
  photo?: File | null;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone?: string | null;
  /** Текстовый город проживания кандидата; может отсутствовать. */
  residence_city?: string | null;
  /** ID города из GET /api/v1/cities/. */
  search_city_id?: number;
  /** Желаемые места работы кандидата; null, если не указаны. */
  work_locations?: string | null;
  /** Текст опыта работы кандидата; null, если не указан. */
  work_experience?: string | null;
  /** Текст об образовании кандидата; null, если не указан. */
  education?: string | null;
  /** Находится ли резюме в корзине. */
  is_trash?: boolean;
  /** Дата и время создания записи. Format: date-time */
  created_at?: string;
  /** Время заполнения резюме обработчиком; null, если оно ещё не заполнено. Format: date-time */
  filled_at?: string | null;
  /** Время взятия резюме в обработку; null, если оно ещё не бралось. Format: date-time */
  claimed_at?: string | null;
  /** Время одобрения и публикации резюме; null, если оно не одобрено. Format: date-time */
  accepted_at?: string | null;
};
export type PatchedResumeUpdateRequest = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source?: Source373EnumRequest;
  /** Идентификатор резюме на сайте-источнике. */
  external_id?: string;
  /** Имя кандидата; null, если не указано. */
  full_name?: string | null;
  /** Желаемая должность кандидата; null, если не указана. */
  job_title?: string | null;
  /** Возраст кандидата в годах; null, если не указан. */
  age?: number | null;
  /** Пол кандидата: male, female или null, если не указан. */
  gender?: (GenderEnumRequest | NullEnumRequest) | null;
  /** Ссылка на фотографию из источника; null, если она не указана. */
  photo_url?: (string | string) | null;
  /** Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data. Format: binary */
  photo?: File | null;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone?: string | null;
  /** Текстовый город проживания кандидата; может отсутствовать. */
  residence_city?: string | null;
  /** ID города из GET /api/v1/cities/. */
  search_city_id?: number;
  /** Желаемые места работы кандидата; null, если не указаны. */
  work_locations?: string | null;
  /** Текст опыта работы кандидата; null, если не указан. */
  work_experience?: string | null;
  /** Текст об образовании кандидата; null, если не указан. */
  education?: string | null;
  /** Находится ли резюме в корзине. */
  is_trash?: boolean;
  /** Дата и время создания записи. Format: date-time */
  created_at?: string;
  /** Время заполнения резюме обработчиком; null, если оно ещё не заполнено. Format: date-time */
  filled_at?: string | null;
  /** Время взятия резюме в обработку; null, если оно ещё не бралось. Format: date-time */
  claimed_at?: string | null;
  /** Время одобрения и публикации резюме; null, если оно не одобрено. Format: date-time */
  accepted_at?: string | null;
};
export type PatchedRobotaAccountCreate = {
  /** Логин аккаунта Robota.ua. */
  username?: string;
};
export type PatchedRobotaAccountCreateRequest = {
  /** Логин аккаунта Robota.ua. */
  username?: string;
  /** Пароль аккаунта Robota.ua. В ответе API отсутствует. */
  password?: string;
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
  /** Текстовый город проживания кандидата; может отсутствовать. */
  residence_city: string | null;
  /** Количество новых доступных резюме после отметки просмотра. */
  new_count: number;
};
export type ResumeCityCountRequest = {
  /** Текстовый город проживания кандидата; может отсутствовать. */
  residence_city: string | null;
  /** Количество новых доступных резюме после отметки просмотра. */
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
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source45dEnum;
  /** Момент времени, по которому рассчитаны или подтверждаются новые резюме. Format: date-time */
  as_of: string;
};
export type ResumeCountsAckRequest = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source45dEnumRequest;
  /** Момент времени, по которому рассчитаны или подтверждаются новые резюме. Format: date-time */
  as_of: string;
};
export type ResumeCountsCheckpoint = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source45dEnum;
  /** Момент, до которого резюме источника отмечены просмотренными. Format: date-time */
  seen_through_at: string;
};
export type ResumeCountsCheckpointRequest = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source45dEnumRequest;
  /** Момент, до которого резюме источника отмечены просмотренными. Format: date-time */
  seen_through_at: string;
};
export type ResumeCreate = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source49cEnum;
  /** Имя кандидата; null, если не указано. */
  full_name: string;
  /** Желаемая должность кандидата; null, если не указана. */
  job_title: string;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  /** Возраст кандидата в годах; null, если не указан. */
  age?: number | null;
  /** Текстовый город проживания кандидата; может отсутствовать. */
  residence_city?: string | null;
  /** ID города из GET /api/v1/cities/. */
  search_city_id: number;
  /** Желаемые места работы кандидата; null, если не указаны. */
  work_locations?: string | null;
  /** Текст опыта работы кандидата; null, если не указан. */
  work_experience?: string | null;
  /** Текст об образовании кандидата; null, если не указан. */
  education?: string | null;
};
export type ResumeCreateRequest = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source49cEnumRequest;
  /** Имя кандидата; null, если не указано. */
  full_name: string;
  /** Желаемая должность кандидата; null, если не указана. */
  job_title: string;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  /** Возраст кандидата в годах; null, если не указан. */
  age?: number | null;
  /** Текстовый город проживания кандидата; может отсутствовать. */
  residence_city?: string | null;
  /** ID города из GET /api/v1/cities/. */
  search_city_id: number;
  /** Желаемые места работы кандидата; null, если не указаны. */
  work_locations?: string | null;
  /** Текст опыта работы кандидата; null, если не указан. */
  work_experience?: string | null;
  /** Текст об образовании кандидата; null, если не указан. */
  education?: string | null;
};
export type ResumeImport = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source49cEnum;
  /** Идентификатор резюме на сайте-источнике. */
  external_id: string;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  /** ID города из GET /api/v1/cities/. */
  search_city_id: number;
};
export type ResumeImportRequest = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source49cEnumRequest;
  /** Идентификатор резюме на сайте-источнике. */
  external_id: string;
  /** Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс. */
  phone: string;
  /** ID города из GET /api/v1/cities/. */
  search_city_id: number;
};
export type ResumeNewCounts = {
  /** Момент времени, по которому рассчитаны или подтверждаются новые резюме. Format: date-time */
  as_of: string;
  /** Показатели, сгруппированные по источникам. */
  sources: Array<ResumeSourceCount>;
};
export type ResumeNewCountsRequest = {
  /** Момент времени, по которому рассчитаны или подтверждаются новые резюме. Format: date-time */
  as_of: string;
  /** Показатели, сгруппированные по источникам. */
  sources: Array<ResumeSourceCountRequest>;
};
export type ResumeNotFound = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ResumeNotFoundRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ResumeNote = {
  /** Полный текст личной заметки. */
  comment: string;
};
export type ResumeNoteRequest = {
  /** Полный текст личной заметки. */
  comment: string;
};
export type ResumeNoteDetail = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ResumeNoteDetailRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ResumeNoteValidationErrors = {
  /** Текст личной заметки пользователя к резюме. */
  comment: Array<string>;
};
export type ResumeNoteValidationErrorsRequest = {
  /** Текст личной заметки пользователя к резюме. */
  comment: Array<string>;
};
export type ResumePageNotFound = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ResumePageNotFoundRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ResumeProcessingStatistics = {
  /** Источник, выбранный для отчёта.

* `all` - Оба источника
* `work_ua` - Work.ua
* `robota_ua` - Robota.ua */
  source: Source9eaEnum;
  /** ID города поиска или null для всех городов. */
  city_id: number | null;
  /** Начало периода включительно, UTC. Format: date-time */
  start_at: string;
  /** Конец периода исключительно, UTC. Format: date-time */
  end_at: string;
  /** Размер выборки. */
  resume_count: number;
  /** Среднее время заполнения в секундах. Format: double */
  average_seconds: number | null;
};
export type ResumeProcessingStatisticsRequest = {
  /** Источник, выбранный для отчёта.

* `all` - Оба источника
* `work_ua` - Work.ua
* `robota_ua` - Robota.ua */
  source: Source9eaEnumRequest;
  /** ID города поиска или null для всех городов. */
  city_id: number | null;
  /** Начало периода включительно, UTC. Format: date-time */
  start_at: string;
  /** Конец периода исключительно, UTC. Format: date-time */
  end_at: string;
  /** Размер выборки. */
  resume_count: number;
  /** Среднее время заполнения в секундах. Format: double */
  average_seconds: number | null;
};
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
  /** Список источников, выбранных для удаления резюме. */
  source: Array<Source49cEnum>;
  /** Начало периода создания резюме включительно; null означает отсутствие нижней границы. Format: date-time */
  created_from: string | null;
  /** Верхняя граница периода создания резюме, не включается. Format: date-time */
  created_until: string;
  /** Количество удалённых резюме. */
  deleted: number;
};
export type ResumePurgeResultRequest = {
  /** Список источников, выбранных для удаления резюме. */
  source: Array<Source49cEnumRequest>;
  /** Начало периода создания резюме включительно; null означает отсутствие нижней границы. Format: date-time */
  created_from: string | null;
  /** Верхняя граница периода создания резюме, не включается. Format: date-time */
  created_until: string;
  /** Количество удалённых резюме. */
  deleted: number;
};
export type ResumeRead = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source373Enum;
  /** Идентификатор резюме на сайте-источнике. */
  external_id: string;
  /** Имя кандидата; null, если не указано. */
  full_name: string | null;
  /** Желаемая должность кандидата; null, если не указана. */
  job_title: string | null;
  /** Возраст кандидата в годах; null, если не указан. */
  age: number | null;
  /** Пол кандидата: male, female или null, если не указан. */
  gender: (GenderEnum | NullEnum) | null;
  /** URL загруженной фотографии или фотографии из источника. Format: uri */
  photo_url: string | null;
  /** Телефон кандидата; null, если он не указан. */
  phone: string | null;
  /** Текстовый город проживания кандидата; может отсутствовать. */
  residence_city: string | null;
  /** ID нашего города, в выдаче которого найдено резюме, или null. */
  search_city_id: number | null;
  /** Желаемые места работы кандидата; null, если не указаны. */
  work_locations: string | null;
  /** Текст опыта работы кандидата; null, если не указан. */
  work_experience: string | null;
  /** Текст об образовании кандидата; null, если не указан. */
  education: string | null;
  /** Находится ли резюме в корзине. */
  is_trash: boolean;
  /** Дата и время создания записи. Format: date-time */
  created_at: string;
  /** Время заполнения резюме обработчиком; null, если оно ещё не заполнено. Format: date-time */
  filled_at: string | null;
  /** Время взятия резюме в обработку; null, если оно ещё не бралось. Format: date-time */
  claimed_at: string | null;
  /** Время одобрения и публикации резюме; null, если оно не одобрено. Format: date-time */
  accepted_at: string | null;
};
export type ResumeReadRequest = Record<string, unknown>;
export type ResumeRejectConflict = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ResumeRejectConflictRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ResumeSourceCount = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source45dEnum;
  /** Количество новых доступных резюме после отметки просмотра. */
  new_count: number;
  /** Разбивка показателей по городам. */
  cities: Array<ResumeCityCount>;
};
export type ResumeSourceCountRequest = {
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: Source45dEnumRequest;
  /** Количество новых доступных резюме после отметки просмотра. */
  new_count: number;
  /** Разбивка показателей по городам. */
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
  /** Источник статистики; all означает оба источника. */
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
  /** Источник статистики; all означает оба источника. */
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
  /** Источник статистики; all означает оба источника. */
  source: Source9eaEnum;
  /** Начало интервала включительно, дата и время в ISO 8601. Format: date-time */
  start_at: string;
  /** Конец интервала исключительно, дата и время в ISO 8601. Format: date-time */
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
  /** Источник статистики; all означает оба источника. */
  source: Source9eaEnumRequest;
  /** Начало интервала включительно, дата и время в ISO 8601. Format: date-time */
  start_at: string;
  /** Конец интервала исключительно, дата и время в ISO 8601. Format: date-time */
  end_at: string;
  /** Статистика по источникам и их активным городам. */
  sources: Array<ResumeSourceStatisticsRequest>;
};
export type ResumeStatusResponse = {
  /** Личный статус контакта.

* `new` - Новый
* `no_answer` - Недозвон
* `callback` - Перезвон (думает)
* `interview` - Приглашён на собеседование
* `rejected` - Отказ
* `blacklist` - Чёрный список
* `wrong_number` - Неправильный номер
* `not_relevant` - Неактуально */
  status: StatusEnum;
};
export type ResumeStatusResponseRequest = {
  /** Личный статус контакта.

* `new` - Новый
* `no_answer` - Недозвон
* `callback` - Перезвон (думает)
* `interview` - Приглашён на собеседование
* `rejected` - Отказ
* `blacklist` - Чёрный список
* `wrong_number` - Неправильный номер
* `not_relevant` - Неактуально */
  status: StatusEnumRequest;
};
export type ResumeStatusValidationErrors = {
  /** Личный статус пользователя для резюме. */
  status: Array<string>;
};
export type ResumeStatusValidationErrorsRequest = {
  /** Личный статус пользователя для резюме. */
  status: Array<string>;
};
export type ResumeTrashConflict = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ResumeTrashConflictRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type RobotaAccount = {
  /** Идентификатор записи в базе сервиса. */
  id: number;
  /** Логин аккаунта Robota.ua. */
  username: string;
  /** Дата последнего сохранения JWT, если известна. Format: date-time */
  authorized_at: string | null;
};
export type RobotaAccountRequest = Record<string, unknown>;
export type RobotaAccountCreate = {
  /** Логин аккаунта Robota.ua. */
  username: string;
};
export type RobotaAccountCreateRequest = {
  /** Логин аккаунта Robota.ua. */
  username: string;
  /** Пароль аккаунта Robota.ua. В ответе API отсутствует. */
  password: string;
};
export type RobotaAccountError = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type RobotaAccountErrorRequest = {
  /** Описание результата или ошибки. */
  detail: string;
};
export type ScheduledCall = {
  /** ID резюме в базе сервиса. */
  resume_id: number;
  /** Имя кандидата; null, если не указано. */
  full_name: string | null;
  /** Желаемая должность кандидата; null, если не указана. */
  job_title: string | null;
  /** Дата и время личного созвона; null означает, что созвон не назначен или удаляется. Format: date-time */
  call_at: string;
  /** Источник: work_ua или robota_ua; допустимые значения зависят от операции. */
  source: string;
  /** Телефон кандидата; null, если он не указан. */
  phone: string | null;
  /** Текстовый город проживания кандидата; может отсутствовать. */
  residence_city: string | null;
};
export type ScheduledCallRequest = Record<string, unknown>;
export type Source373Enum = 'work_ua' | 'robota_ua' | 'manual';
export type Source373EnumRequest = 'work_ua' | 'robota_ua' | 'manual';
export type Source45dEnum = 'work_ua' | 'robota_ua';
export type Source45dEnumRequest = 'work_ua' | 'robota_ua';
export type Source49cEnum = 'work_ua' | 'robota_ua';
export type Source49cEnumRequest = 'work_ua' | 'robota_ua';
export type Source9eaEnum = 'all' | 'work_ua' | 'robota_ua';
export type Source9eaEnumRequest = 'all' | 'work_ua' | 'robota_ua';
export type StatusEnum =
  | 'new'
  | 'no_answer'
  | 'callback'
  | 'interview'
  | 'rejected'
  | 'blacklist'
  | 'wrong_number'
  | 'not_relevant';
export type StatusEnumRequest =
  | 'new'
  | 'no_answer'
  | 'callback'
  | 'interview'
  | 'rejected'
  | 'blacklist'
  | 'wrong_number'
  | 'not_relevant';
export type TokenPairResponse = {
  /** Access JWT для авторизованных запросов к API. */
  access: string;
  /** Refresh JWT для получения нового access-токена. */
  refresh: string;
};
export type TokenPairResponseRequest = {
  /** Access JWT для авторизованных запросов к API. */
  access: string;
  /** Refresh JWT для получения нового access-токена. */
  refresh: string;
};
export type TokenRefreshRequest = {
  /** Refresh JWT для получения нового access-токена. */
  refresh: string;
};
export type TokenRefreshRequestRequest = {
  /** Refresh JWT для получения нового access-токена. */
  refresh: string;
};
export type TokenRefreshResponse = {
  /** Access JWT для авторизованных запросов к API. */
  access: string;
};
export type TokenRefreshResponseRequest = {
  /** Access JWT для авторизованных запросов к API. */
  access: string;
};
export type TokenVerify = Record<string, unknown>;
export type TokenVerifyRequest = {
  /** JWT, действительность которого необходимо проверить. */
  token: string;
};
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
          | 'city.updated'
          | 'parser_instance.started'
          | 'parser_instance.deleted'
          | 'robota_account.created'
          | 'robota_account.updated'
          | 'robota_account.deleted';
        object_id?: number;
        object_type?:
          | 'resume'
          | 'resume_collection'
          | 'city'
          | 'parser_instance'
          | 'robota_account'
          | 'user';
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
    input: {
      query?: {
        is_hidden?: boolean;
        page_size?: number;
        robota_ua_page?: number;
        source?: Array<'robota_ua' | 'work_ua'>;
        work_ua_page?: number;
      };
    };
    response: Array<AdminCityGroups> | AdminCityGroups;
    responses: {
      '200': Array<AdminCityGroups> | AdminCityGroups;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  admin_cities_create: {
    input: { body: CityWriteRequest };
    response: CityRead;
    responses: {
      '201': CityRead;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  admin_cities_retrieve: {
    input: { path: { id: number } };
    response: CityRead;
    responses: {
      '200': CityRead;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': CityNotFound;
    };
  };
  admin_cities_partial_update: {
    input: { path: { id: number }; body?: PatchedCityWriteRequest };
    response: CityRead;
    responses: {
      '200': CityRead;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': CityNotFound;
    };
  };
  admin_parsers_error_statistics_retrieve: {
    input: {
      query?: {
        account_id?: number;
        account_username?: string;
        category?: string;
        city_id?: number;
        /** Format: date-time */
        end_at?: string;
        parser_type?: 'city' | 'resume';
        source?: 'all' | 'work_ua' | 'robota_ua';
        /** Format: date-time */
        start_at?: string;
      };
    };
    response: ParserErrorStatistics;
    responses: {
      '200': ParserErrorStatistics;
      '400': { [key: string]: Array<string> };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '503': { detail?: string };
    };
  };
  admin_parsers_instances_list: {
    input: { query?: { page?: number; page_size?: number } };
    response: PaginatedParserInstanceStatusList;
    responses: {
      '200': PaginatedParserInstanceStatusList;
      '401': ParserInstanceError;
      '403': ParserInstanceError;
      '404': ParserInstanceError;
    };
  };
  admin_parsers_instances_create: {
    input: { body: ParserInstanceCreateRequest };
    response: ParserInstance;
    responses: {
      '201': ParserInstance;
      '400': { [key: string]: Array<string> };
      '401': ParserInstanceError;
      '403': ParserInstanceError;
      '503': ParserInstanceError;
    };
  };
  admin_parsers_instances_destroy: {
    input: { path: { instance_id: number } };
    response: undefined;
    responses: {
      '204': undefined;
      '401': ParserInstanceError;
      '403': ParserInstanceError;
      '404': ParserInstanceError;
      '409': ParserInstanceError;
      '503': ParserInstanceError;
    };
  };
  admin_parsers_robota_accounts_list: {
    input: { query?: { page?: number; page_size?: number } };
    response: PaginatedRobotaAccountList;
    responses: {
      '200': PaginatedRobotaAccountList;
      '401': RobotaAccountError;
      '403': RobotaAccountError;
      '404': RobotaAccountError;
    };
  };
  admin_parsers_robota_accounts_create: {
    input: { body: RobotaAccountCreateRequest };
    response: RobotaAccount;
    responses: {
      '201': RobotaAccount;
      '400': { [key: string]: Array<string> };
      '401': RobotaAccountError;
      '403': RobotaAccountError;
    };
  };
  admin_parsers_robota_accounts_retrieve: {
    input: { path: { account_id: number } };
    response: RobotaAccount;
    responses: {
      '200': RobotaAccount;
      '401': RobotaAccountError;
      '403': RobotaAccountError;
      '404': RobotaAccountError;
    };
  };
  admin_parsers_robota_accounts_partial_update: {
    input: {
      path: { account_id: number };
      body?: PatchedRobotaAccountCreateRequest;
    };
    response: RobotaAccount;
    responses: {
      '200': RobotaAccount;
      '400': { [key: string]: Array<string> };
      '401': RobotaAccountError;
      '403': RobotaAccountError;
      '404': RobotaAccountError;
    };
  };
  admin_parsers_robota_accounts_destroy: {
    input: { path: { account_id: number } };
    response: undefined;
    responses: {
      '204': undefined;
      '401': RobotaAccountError;
      '403': RobotaAccountError;
      '404': RobotaAccountError;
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
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': ResumePageNotFound;
    };
  };
  admin_resumes_create: {
    input: { body: ResumeCreateRequest };
    response: ResumeRead;
    responses: {
      '201': ResumeRead;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  admin_resumes_retrieve: {
    input: { path: { id: number } };
    response: ResumeRead;
    responses: {
      '200': ResumeRead;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': ResumeNotFound;
    };
  };
  admin_resumes_partial_update: {
    input: { path: { id: number }; body?: PatchedResumeUpdateRequest };
    response: ResumeRead;
    responses: {
      '200': ResumeRead;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': ResumeNotFound;
    };
  };
  admin_resumes_destroy: {
    input: { path: { id: number } };
    response: undefined;
    responses: {
      '204': undefined;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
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
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': ResumeNotFound;
    };
  };
  admin_resumes_trash_create: {
    input: { path: { id: number } };
    response: ResumeRead;
    responses: {
      '200': ResumeRead;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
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
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': ImportedResumeNotFound;
      '409': ImportedResumeConflict;
      '502': ImportedResumeSourceError;
    };
  };
  admin_resumes_processing_statistics_retrieve: {
    input: {
      query?: {
        city_id?: number;
        /** Format: date-time */
        end_at?: string;
        source?: 'all' | 'work_ua' | 'robota_ua';
        /** Format: date-time */
        start_at?: string;
      };
    };
    response: ResumeProcessingStatistics;
    responses: {
      '200': ResumeProcessingStatistics;
      '400': { [key: string]: Array<string> };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  admin_resumes_purge_destroy: {
    input: { body: ResumePurgeRequest };
    response: ResumePurgeResult;
    responses: {
      '200': ResumePurgeResult;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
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
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  admin_users_list: {
    input: {
      query?: { admins_page?: number; page_size?: number; users_page?: number };
    };
    response: AdminUserGroups;
    responses: {
      '200': AdminUserGroups;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  admin_users_create: {
    input: { body: AdminUserCreateRequest };
    response: AdminUserManage;
    responses: {
      '201': AdminUserManage;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  admin_users_retrieve: {
    input: { path: { id: number } };
    response: AdminUserDetail;
    responses: {
      '200': AdminUserDetail;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  admin_users_partial_update: {
    input: { path: { id: number }; body?: PatchedAdminUserManageRequest };
    response: AdminUserManage;
    responses: {
      '200': AdminUserManage;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  admin_users_password_create: {
    input: { path: { id: number }; body: AdminUserPasswordRequest };
    response: undefined;
    responses: {
      '204': undefined;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '403': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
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
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  client_calls_list: {
    input: { query?: { page?: number; page_size?: number } };
    response: PaginatedScheduledCallList;
    responses: {
      '200': PaginatedScheduledCallList;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  client_notifications_list: {
    input: { query?: { page?: number; page_size?: number } };
    response: PaginatedCallNotificationList;
    responses: {
      '200': PaginatedCallNotificationList;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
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
          | 'no_answer'
          | 'callback'
          | 'interview'
          | 'rejected'
          | 'blacklist'
          | 'wrong_number'
          | 'not_relevant'
        >;
      };
    };
    response: PaginatedClientResumeReadList;
    responses: {
      '200': PaginatedClientResumeReadList;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  client_resumes_retrieve: {
    input: { path: { id: number } };
    response: ClientResumeRead;
    responses: {
      '200': ClientResumeRead;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  client_resumes_call_retrieve: {
    input: { path: { id: number } };
    response: CallRead;
    responses: {
      '200': CallRead;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  client_resumes_call_update: {
    input: { path: { id: number }; body: CallWriteRequest };
    response: CallRead;
    responses: {
      '200': CallRead;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  client_resumes_call_reminder_read_create: {
    input: { path: { id: number } };
    response: CallRead;
    responses: {
      '200': CallRead;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
      '404': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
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
    response: ResumeStatusResponse;
    responses: {
      '200': ResumeStatusResponse;
      '401': ResumeNoteDetail;
      '404': ResumeNoteDetail;
    };
  };
  client_resumes_status_partial_update: {
    input: { path: { id: number }; body?: PatchedResumeStatusRequest };
    response: ResumeStatusResponse;
    responses: {
      '200': ResumeStatusResponse;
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
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  client_resumes_new_counts_ack_create: {
    input: { body: ResumeCountsAckRequest };
    response: ResumeCountsCheckpoint;
    responses: {
      '200': ResumeCountsCheckpoint;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  token_create: {
    input: { body: LoginRequest };
    response: TokenPairResponse;
    responses: {
      '200': TokenPairResponse;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  token_refresh_create: {
    input: { body: TokenRefreshRequestRequest };
    response: TokenRefreshResponse;
    responses: {
      '200': TokenRefreshResponse;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  token_verify_create: {
    input: { body: TokenVerifyRequest };
    response: Record<string, unknown>;
    responses: {
      '200': Record<string, unknown>;
      '400': { [key: string]: unknown };
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
  users_me_retrieve: {
    input: Record<string, never>;
    response: CurrentUser;
    responses: {
      '200': CurrentUser;
      '401': {
        /** Описание ошибки запроса. */
        detail: string;
        [key: string]: unknown;
      };
    };
  };
}
