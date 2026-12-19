// Generated from scripts/contracts/openapi.json; do not edit.
// SHA256: 78e24dfefd182dde99c2cdc171241a5af9e5e92b749918e408dadc4531f683a1
import type { Schema, OperationSchema } from '../schema';
export const schemas: Record<string, Schema> = {
  ActiveSubscription: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'ID подписки в базе сервиса.',
      },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source45dEnum' }],
        title: 'Источник',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      starts_at: {
        type: 'string',
        format: 'date-time',
        title: 'Начало подписки',
        description: 'Начало действия подписки включительно.',
      },
      ends_at: {
        type: 'string',
        format: 'date-time',
        title: 'Окончание подписки',
        description: 'Окончание действия подписки; эта граница не включается.',
      },
      created_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата создания',
        description: 'Дата и время создания записи.',
      },
    },
    required: ['created_at', 'ends_at', 'id', 'source', 'starts_at'],
  },
  ActiveSubscriptionRequest: {
    type: 'object',
    properties: {
      source: {
        allOf: [{ $ref: '#/components/schemas/Source45dEnumRequest' }],
        title: 'Источник',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      starts_at: {
        type: 'string',
        format: 'date-time',
        title: 'Начало подписки',
        description: 'Начало действия подписки включительно.',
      },
      ends_at: {
        type: 'string',
        format: 'date-time',
        title: 'Окончание подписки',
        description: 'Окончание действия подписки; эта граница не включается.',
      },
    },
    required: ['ends_at', 'source', 'starts_at'],
    additionalProperties: false,
  },
  AdminAuditLog: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      occurred_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        description: 'Дата и время административного действия.',
      },
      user: {
        allOf: [{ $ref: '#/components/schemas/AdminAuditLogUser' }],
        readOnly: true,
        description: 'Сотрудник, выполнивший административное действие.',
      },
      event: {
        type: 'string',
        readOnly: true,
        title: 'Событие',
        description: 'Код административного действия.',
      },
      object_type: {
        type: 'string',
        readOnly: true,
        title: 'Тип объекта',
        description: 'Тип объекта, над которым выполнено действие.',
      },
      object_id: {
        type: 'integer',
        readOnly: true,
        title: 'ID объекта',
        description: 'ID объекта, над которым выполнено действие.',
      },
      request_id: {
        type: 'string',
        readOnly: true,
        description: 'Идентификатор API-запроса из заголовка X-Request-ID.',
      },
      body: {
        readOnly: true,
        title: 'Данные действия',
        description:
          'Безопасные данные действия с замаскированной личной информацией.',
      },
    },
    required: [
      'body',
      'event',
      'id',
      'object_id',
      'object_type',
      'occurred_at',
      'request_id',
      'user',
    ],
  },
  AdminAuditLogRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  AdminAuditLogDetailError: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  AdminAuditLogDetailErrorRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  AdminAuditLogUser: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        description: 'Идентификатор записи в базе сервиса.',
      },
      username: { type: 'string', description: 'Логин пользователя.' },
    },
    required: ['id', 'username'],
  },
  AdminAuditLogUserRequest: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        description: 'Идентификатор записи в базе сервиса.',
      },
      username: { type: 'string', description: 'Логин пользователя.' },
    },
    required: ['id', 'username'],
    additionalProperties: false,
  },
  AdminCityGroups: {
    type: 'object',
    properties: {
      work_ua: {
        allOf: [{ $ref: '#/components/schemas/AdminCitySourcePage' }],
        description:
          'Страница городов и настроек Work.ua; присутствует, если источник выбран.',
      },
      robota_ua: {
        allOf: [{ $ref: '#/components/schemas/AdminCitySourcePage' }],
        description:
          'Страница городов и настроек Robota.ua; присутствует, если источник выбран.',
      },
    },
    required: [],
  },
  AdminCityGroupsRequest: {
    type: 'object',
    properties: {
      work_ua: {
        allOf: [{ $ref: '#/components/schemas/AdminCitySourcePageRequest' }],
        description:
          'Страница городов и настроек Work.ua; присутствует, если источник выбран.',
      },
      robota_ua: {
        allOf: [{ $ref: '#/components/schemas/AdminCitySourcePageRequest' }],
        description:
          'Страница городов и настроек Robota.ua; присутствует, если источник выбран.',
      },
    },
    required: [],
    additionalProperties: false,
  },
  AdminCitySource: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        description: 'ID города в нашей базе; одинаковый для обоих источников.',
      },
      name: { type: 'string', description: 'Название города в нашей базе.' },
      is_hidden: {
        type: 'boolean',
        description:
          'Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников.',
      },
      source_id: {
        type: 'string',
        description:
          'ID города на выбранном сайте; пустая строка означает, что он не указан.',
      },
      age_from: {
        type: 'integer',
        nullable: true,
        description:
          'Нижняя возрастная граница поиска для источника; null означает, что она не задана.',
      },
      age_to: {
        type: 'integer',
        nullable: true,
        description:
          'Верхняя возрастная граница поиска для источника; null означает, что она не задана.',
      },
      enabled: {
        type: 'boolean',
        description: 'Включена ли обработка города для этого источника.',
      },
      remote: {
        type: 'boolean',
        description:
          'Признак удалённой работы в настройках города для выбранного источника.',
      },
      processed_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        description:
          'Время последнего взятия города обработчиком этого источника; не подтверждает успешное завершение. null — город ещё не брался.',
      },
      pending_resumes_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Количество заполненных неодобренных резюме вне корзины для этого города поиска и источника.',
      },
    },
    required: [
      'age_from',
      'age_to',
      'enabled',
      'id',
      'is_hidden',
      'name',
      'pending_resumes_count',
      'processed_at',
      'remote',
      'source_id',
    ],
  },
  AdminCitySourceRequest: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        description: 'ID города в нашей базе; одинаковый для обоих источников.',
      },
      name: { type: 'string', description: 'Название города в нашей базе.' },
      is_hidden: {
        type: 'boolean',
        description:
          'Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников.',
      },
      source_id: {
        type: 'string',
        description:
          'ID города на выбранном сайте; пустая строка означает, что он не указан.',
      },
      age_from: {
        type: 'integer',
        nullable: true,
        description:
          'Нижняя возрастная граница поиска для источника; null означает, что она не задана.',
      },
      age_to: {
        type: 'integer',
        nullable: true,
        description:
          'Верхняя возрастная граница поиска для источника; null означает, что она не задана.',
      },
      enabled: {
        type: 'boolean',
        description: 'Включена ли обработка города для этого источника.',
      },
      remote: {
        type: 'boolean',
        description:
          'Признак удалённой работы в настройках города для выбранного источника.',
      },
      processed_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        description:
          'Время последнего взятия города обработчиком этого источника; не подтверждает успешное завершение. null — город ещё не брался.',
      },
      pending_resumes_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Количество заполненных неодобренных резюме вне корзины для этого города поиска и источника.',
      },
    },
    required: [
      'age_from',
      'age_to',
      'enabled',
      'id',
      'is_hidden',
      'name',
      'pending_resumes_count',
      'processed_at',
      'remote',
      'source_id',
    ],
    additionalProperties: false,
  },
  AdminCitySourcePage: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        description: 'Общее количество городов в группе, на всех страницах.',
      },
      total_pages: {
        type: 'integer',
        description: 'Общее количество страниц в группе.',
      },
      current_page: {
        type: 'integer',
        description: 'Номер текущей страницы этой группы.',
      },
      page_size: {
        type: 'integer',
        description:
          'Размер страницы этой группы; по умолчанию 9, максимум 100.',
      },
      items_on_page: {
        type: 'integer',
        description: 'Количество городов на текущей странице.',
      },
      next: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description:
          'Ссылка на следующую страницу группы или null, если её нет.',
      },
      previous: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description:
          'Ссылка на предыдущую страницу группы или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminCitySource' },
        description: 'Города и настройки текущего источника на этой странице.',
      },
    },
    required: [
      'count',
      'current_page',
      'items_on_page',
      'next',
      'page_size',
      'previous',
      'results',
      'total_pages',
    ],
  },
  AdminCitySourcePageRequest: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        description: 'Общее количество городов в группе, на всех страницах.',
      },
      total_pages: {
        type: 'integer',
        description: 'Общее количество страниц в группе.',
      },
      current_page: {
        type: 'integer',
        description: 'Номер текущей страницы этой группы.',
      },
      page_size: {
        type: 'integer',
        description:
          'Размер страницы этой группы; по умолчанию 9, максимум 100.',
      },
      items_on_page: {
        type: 'integer',
        description: 'Количество городов на текущей странице.',
      },
      next: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description:
          'Ссылка на следующую страницу группы или null, если её нет.',
      },
      previous: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description:
          'Ссылка на предыдущую страницу группы или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminCitySourceRequest' },
        description: 'Города и настройки текущего источника на этой странице.',
      },
    },
    required: [
      'count',
      'current_page',
      'items_on_page',
      'next',
      'page_size',
      'previous',
      'results',
      'total_pages',
    ],
    additionalProperties: false,
  },
  AdminUser: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      active_subscriptions: {
        type: 'array',
        items: { $ref: '#/components/schemas/ActiveSubscription' },
        readOnly: true,
        description: 'Действующие подписки пользователя на источники резюме.',
      },
    },
    required: ['active_subscriptions', 'id', 'username'],
  },
  AdminUserRequest: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
    },
    required: ['username'],
    additionalProperties: false,
  },
  AdminUserCreate: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: {
        type: 'string',
        title: 'Имя',
        maxLength: 150,
        description: 'Имя пользователя.',
      },
      last_name: {
        type: 'string',
        title: 'Фамилия',
        maxLength: 150,
        description: 'Фамилия пользователя.',
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_active: {
        type: 'boolean',
        title: 'Активный',
        description:
          'Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      is_superuser: {
        type: 'boolean',
        title: 'Статус суперпользователя',
        description:
          'Указывает, что пользователь имеет все права без явного их назначения.',
      },
      groups: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Группы пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      user_permissions: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      date_joined: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата регистрации',
        description: 'Дата и время создания аккаунта.',
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Последний вход',
        description:
          'Дата и время последнего входа или null, если вход не записан.',
      },
    },
    required: ['date_joined', 'id', 'last_login', 'username'],
  },
  AdminUserCreateRequest: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: {
        type: 'string',
        title: 'Имя',
        maxLength: 150,
        description: 'Имя пользователя.',
      },
      last_name: {
        type: 'string',
        title: 'Фамилия',
        maxLength: 150,
        description: 'Фамилия пользователя.',
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_active: {
        type: 'boolean',
        title: 'Активный',
        description:
          'Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      is_superuser: {
        type: 'boolean',
        title: 'Статус суперпользователя',
        description:
          'Указывает, что пользователь имеет все права без явного их назначения.',
      },
      groups: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Группы пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      user_permissions: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      password: {
        type: 'string',
        writeOnly: true,
        description: 'Пароль пользователя.',
      },
    },
    required: ['password', 'username'],
    additionalProperties: false,
  },
  AdminUserDetail: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      active_subscriptions: {
        type: 'array',
        items: { $ref: '#/components/schemas/ActiveSubscription' },
        readOnly: true,
        description: 'Действующие подписки пользователя на источники резюме.',
      },
    },
    required: ['active_subscriptions', 'id', 'username'],
  },
  AdminUserDetailRequest: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
    },
    required: ['username'],
    additionalProperties: false,
  },
  AdminUserGroups: {
    type: 'object',
    properties: {
      admins: {
        $ref: '#/components/schemas/AdminUserPage',
        description:
          'Страница пользователей с правами сотрудника или суперпользователя.',
      },
      users: {
        $ref: '#/components/schemas/AdminUserPage',
        description: 'Страница остальных пользователей.',
      },
    },
    required: ['admins', 'users'],
  },
  AdminUserGroupsRequest: {
    type: 'object',
    properties: {
      admins: {
        $ref: '#/components/schemas/AdminUserPageRequest',
        description:
          'Страница пользователей с правами сотрудника или суперпользователя.',
      },
      users: {
        $ref: '#/components/schemas/AdminUserPageRequest',
        description: 'Страница остальных пользователей.',
      },
    },
    required: ['admins', 'users'],
    additionalProperties: false,
  },
  AdminUserManage: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: {
        type: 'string',
        title: 'Имя',
        maxLength: 150,
        description: 'Имя пользователя.',
      },
      last_name: {
        type: 'string',
        title: 'Фамилия',
        maxLength: 150,
        description: 'Фамилия пользователя.',
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_active: {
        type: 'boolean',
        title: 'Активный',
        description:
          'Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      is_superuser: {
        type: 'boolean',
        title: 'Статус суперпользователя',
        description:
          'Указывает, что пользователь имеет все права без явного их назначения.',
      },
      groups: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Группы пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      user_permissions: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      date_joined: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата регистрации',
        description: 'Дата и время создания аккаунта.',
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Последний вход',
        description:
          'Дата и время последнего входа или null, если вход не записан.',
      },
    },
    required: ['date_joined', 'id', 'last_login', 'username'],
  },
  AdminUserManageRequest: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: {
        type: 'string',
        title: 'Имя',
        maxLength: 150,
        description: 'Имя пользователя.',
      },
      last_name: {
        type: 'string',
        title: 'Фамилия',
        maxLength: 150,
        description: 'Фамилия пользователя.',
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_active: {
        type: 'boolean',
        title: 'Активный',
        description:
          'Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      is_superuser: {
        type: 'boolean',
        title: 'Статус суперпользователя',
        description:
          'Указывает, что пользователь имеет все права без явного их назначения.',
      },
      groups: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Группы пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      user_permissions: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
    },
    required: ['username'],
    additionalProperties: false,
  },
  AdminUserPage: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        description: 'Общее количество записей во всех страницах списка.',
      },
      total_pages: {
        type: 'integer',
        description: 'Общее количество страниц списка.',
      },
      current_page: { type: 'integer', description: 'Номер текущей страницы.' },
      page_size: {
        type: 'integer',
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        description: 'Количество записей на текущей странице.',
      },
      next: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminUser' },
        description: 'Записи на текущей странице.',
      },
    },
    required: [
      'count',
      'current_page',
      'items_on_page',
      'next',
      'page_size',
      'previous',
      'results',
      'total_pages',
    ],
  },
  AdminUserPageRequest: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        description: 'Общее количество записей во всех страницах списка.',
      },
      total_pages: {
        type: 'integer',
        description: 'Общее количество страниц списка.',
      },
      current_page: { type: 'integer', description: 'Номер текущей страницы.' },
      page_size: {
        type: 'integer',
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        description: 'Количество записей на текущей странице.',
      },
      next: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminUserRequest' },
        description: 'Записи на текущей странице.',
      },
    },
    required: [
      'count',
      'current_page',
      'items_on_page',
      'next',
      'page_size',
      'previous',
      'results',
      'total_pages',
    ],
    additionalProperties: false,
  },
  AdminUserPassword: { type: 'object', properties: {}, required: [] },
  AdminUserPasswordRequest: {
    type: 'object',
    properties: {
      password: {
        type: 'string',
        writeOnly: true,
        description: 'Пароль пользователя.',
      },
    },
    required: ['password'],
    additionalProperties: false,
  },
  CallNotification: {
    type: 'object',
    properties: {
      resume_id: {
        type: 'integer',
        readOnly: true,
        description: 'ID резюме в базе сервиса.',
      },
      full_name: {
        type: 'string',
        readOnly: true,
        nullable: true,
        description: 'Имя кандидата; null, если не указано.',
      },
      job_title: {
        type: 'string',
        readOnly: true,
        nullable: true,
        description: 'Желаемая должность кандидата; null, если не указана.',
      },
      call_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        description:
          'Дата и время личного созвона; null означает, что созвон не назначен или удаляется.',
      },
    },
    required: ['call_at', 'full_name', 'job_title', 'resume_id'],
  },
  CallNotificationRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  CallRead: {
    type: 'object',
    properties: {
      call_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        description:
          'Дата и время личного созвона; null означает, что созвон не назначен или удаляется.',
      },
      call_reminder_read: {
        type: 'boolean',
        readOnly: true,
        description: 'Прочитано ли личное напоминание о созвоне.',
      },
    },
    required: ['call_at', 'call_reminder_read'],
  },
  CallReadRequest: {
    type: 'object',
    properties: {
      call_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        description:
          'Дата и время личного созвона; null означает, что созвон не назначен или удаляется.',
      },
    },
    required: ['call_at'],
    additionalProperties: false,
  },
  CallWrite: {
    type: 'object',
    properties: {
      call_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        description:
          'Дата и время личного созвона; null означает, что созвон не назначен или удаляется.',
      },
    },
    required: ['call_at'],
  },
  CallWriteRequest: {
    type: 'object',
    properties: {
      call_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        description:
          'Дата и время личного созвона; null означает, что созвон не назначен или удаляется.',
      },
    },
    required: ['call_at'],
    additionalProperties: false,
  },
  CityNotFound: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  CityNotFoundRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  CityRead: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'ID города в нашей базе.',
      },
      name: {
        type: 'string',
        readOnly: true,
        description:
          'Название города в нашей базе; обязательное непустое поле.',
      },
      is_hidden: {
        type: 'boolean',
        readOnly: true,
        title: 'Скрыт в списке городов администратора',
        description:
          'Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников.',
      },
      work_ua_id: {
        type: 'string',
        readOnly: true,
        description:
          'ID города на сайте Work.ua; пустая строка означает, что он не указан.',
      },
      work_ua_age_from: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана.',
      },
      work_ua_age_to: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана.',
      },
      work_ua_enabled: {
        type: 'boolean',
        readOnly: true,
        description:
          'Включена ли обработка города для Work.ua; по умолчанию true.',
      },
      work_ua_remote: {
        type: 'boolean',
        readOnly: true,
        title: 'Удалённая работа Work.ua',
        description:
          'Признак удалённой работы в настройках города для Work.ua; по умолчанию false.',
      },
      robota_ua_id: {
        type: 'string',
        readOnly: true,
        description:
          'ID города на сайте Robota.ua; пустая строка означает, что он не указан.',
      },
      robota_ua_age_from: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана.',
      },
      robota_ua_age_to: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана.',
      },
      robota_ua_enabled: {
        type: 'boolean',
        readOnly: true,
        description:
          'Включена ли обработка города для Robota.ua; по умолчанию true.',
      },
      robota_ua_remote: {
        type: 'boolean',
        readOnly: true,
        title: 'Удалённая работа Robota.ua',
        description:
          'Признак удалённой работы в настройках города для Robota.ua; по умолчанию false.',
      },
      work_ua_processed_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        description:
          'Время последнего взятия города обработчиком Work.ua; не подтверждает успех. null — город ещё не брался.',
      },
      robota_ua_processed_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        description:
          'Время последнего взятия города обработчиком Robota.ua; не подтверждает успех. null — город ещё не брался.',
      },
    },
    required: [
      'id',
      'is_hidden',
      'name',
      'robota_ua_age_from',
      'robota_ua_age_to',
      'robota_ua_enabled',
      'robota_ua_id',
      'robota_ua_processed_at',
      'robota_ua_remote',
      'work_ua_age_from',
      'work_ua_age_to',
      'work_ua_enabled',
      'work_ua_id',
      'work_ua_processed_at',
      'work_ua_remote',
    ],
  },
  CityReadRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  CityWrite: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description:
          'Название города в нашей базе; обязательное непустое поле.',
        maxLength: 255,
      },
      is_hidden: {
        type: 'boolean',
        title: 'Скрыт в списке городов администратора',
        description:
          'Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников.',
      },
      work_ua_id: {
        type: 'string',
        description:
          'ID города на сайте Work.ua; пустая строка означает, что он не указан.',
        maxLength: 255,
      },
      work_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана.',
      },
      work_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана.',
      },
      work_ua_enabled: {
        type: 'boolean',
        description:
          'Включена ли обработка города для Work.ua; по умолчанию true.',
      },
      work_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Work.ua',
        description:
          'Признак удалённой работы в настройках города для Work.ua; по умолчанию false.',
      },
      robota_ua_id: {
        type: 'string',
        description:
          'ID города на сайте Robota.ua; пустая строка означает, что он не указан.',
        maxLength: 255,
      },
      robota_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана.',
      },
      robota_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана.',
      },
      robota_ua_enabled: {
        type: 'boolean',
        description:
          'Включена ли обработка города для Robota.ua; по умолчанию true.',
      },
      robota_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Robota.ua',
        description:
          'Признак удалённой работы в настройках города для Robota.ua; по умолчанию false.',
      },
    },
    required: ['name'],
  },
  CityWriteRequest: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description:
          'Название города в нашей базе; обязательное непустое поле.',
        maxLength: 255,
      },
      is_hidden: {
        type: 'boolean',
        title: 'Скрыт в списке городов администратора',
        description:
          'Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников.',
      },
      work_ua_id: {
        type: 'string',
        description:
          'ID города на сайте Work.ua; пустая строка означает, что он не указан.',
        maxLength: 255,
      },
      work_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана.',
      },
      work_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана.',
      },
      work_ua_enabled: {
        type: 'boolean',
        description:
          'Включена ли обработка города для Work.ua; по умолчанию true.',
      },
      work_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Work.ua',
        description:
          'Признак удалённой работы в настройках города для Work.ua; по умолчанию false.',
      },
      robota_ua_id: {
        type: 'string',
        description:
          'ID города на сайте Robota.ua; пустая строка означает, что он не указан.',
        maxLength: 255,
      },
      robota_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана.',
      },
      robota_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана.',
      },
      robota_ua_enabled: {
        type: 'boolean',
        description:
          'Включена ли обработка города для Robota.ua; по умолчанию true.',
      },
      robota_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Robota.ua',
        description:
          'Признак удалённой работы в настройках города для Robota.ua; по умолчанию false.',
      },
    },
    required: ['name'],
    additionalProperties: false,
  },
  ClientCity: {
    type: 'object',
    properties: {
      id: { type: 'integer', description: 'ID города в нашей базе.' },
      name: { type: 'string', description: 'Название города.' },
      source_id: {
        type: 'string',
        description: 'ID города на соответствующем сайте.',
      },
    },
    required: ['id', 'name', 'source_id'],
  },
  ClientCityRequest: {
    type: 'object',
    properties: {
      id: { type: 'integer', description: 'ID города в нашей базе.' },
      name: { type: 'string', description: 'Название города.' },
      source_id: {
        type: 'string',
        description: 'ID города на соответствующем сайте.',
      },
    },
    required: ['id', 'name', 'source_id'],
    additionalProperties: false,
  },
  ClientCityGroups: {
    type: 'object',
    properties: {
      work_ua: {
        $ref: '#/components/schemas/ClientCityPage',
        description: 'Страница городов источника Work.ua.',
      },
      robota_ua: {
        $ref: '#/components/schemas/ClientCityPage',
        description: 'Страница городов источника Robota.ua.',
      },
    },
    required: ['robota_ua', 'work_ua'],
  },
  ClientCityGroupsRequest: {
    type: 'object',
    properties: {
      work_ua: {
        $ref: '#/components/schemas/ClientCityPageRequest',
        description: 'Страница городов источника Work.ua.',
      },
      robota_ua: {
        $ref: '#/components/schemas/ClientCityPageRequest',
        description: 'Страница городов источника Robota.ua.',
      },
    },
    required: ['robota_ua', 'work_ua'],
    additionalProperties: false,
  },
  ClientCityPage: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        description: 'Общее количество записей во всех страницах списка.',
      },
      total_pages: {
        type: 'integer',
        description: 'Общее количество страниц списка.',
      },
      current_page: { type: 'integer', description: 'Номер текущей страницы.' },
      page_size: {
        type: 'integer',
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        description: 'Количество записей на текущей странице.',
      },
      next: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientCity' },
        description: 'Записи на текущей странице.',
      },
    },
    required: [
      'count',
      'current_page',
      'items_on_page',
      'next',
      'page_size',
      'previous',
      'results',
      'total_pages',
    ],
  },
  ClientCityPageRequest: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        description: 'Общее количество записей во всех страницах списка.',
      },
      total_pages: {
        type: 'integer',
        description: 'Общее количество страниц списка.',
      },
      current_page: { type: 'integer', description: 'Номер текущей страницы.' },
      page_size: {
        type: 'integer',
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        description: 'Количество записей на текущей странице.',
      },
      next: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        format: 'uri',
        nullable: true,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientCityRequest' },
        description: 'Записи на текущей странице.',
      },
    },
    required: [
      'count',
      'current_page',
      'items_on_page',
      'next',
      'page_size',
      'previous',
      'results',
      'total_pages',
    ],
    additionalProperties: false,
  },
  ClientPersonalNote: {
    type: 'object',
    properties: {
      comment: {
        type: 'string',
        readOnly: true,
        nullable: true,
        description: 'Текст личной заметки пользователя к резюме.',
      },
      status: {
        allOf: [{ $ref: '#/components/schemas/StatusEnum' }],
        readOnly: true,
        description: 'Личный статус пользователя для резюме.',
      },
      status_changed_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        description:
          'Время последней установки статуса текущим пользователем; null, если оно неизвестно или статус не устанавливался.',
      },
      call_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        description:
          'Дата и время личного созвона; null означает, что созвон не назначен или удаляется.',
      },
      call_reminder_read: {
        type: 'boolean',
        readOnly: true,
        description: 'Прочитано ли личное напоминание о созвоне.',
      },
    },
    required: [
      'call_at',
      'call_reminder_read',
      'comment',
      'status',
      'status_changed_at',
    ],
  },
  ClientPersonalNoteRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  ClientResumeDuplicate: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        description: 'ID совпадающей записи резюме в базе сервиса.',
      },
      source: {
        $ref: '#/components/schemas/Source49cEnum',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
    },
    required: ['id', 'source'],
  },
  ClientResumeDuplicateRequest: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        description: 'ID совпадающей записи резюме в базе сервиса.',
      },
      source: {
        $ref: '#/components/schemas/Source49cEnumRequest',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
    },
    required: ['id', 'source'],
    additionalProperties: false,
  },
  ClientResumeDuplicates: {
    type: 'object',
    properties: {
      external_id: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicate' },
        description: 'Доступные записи с тем же внешним ID в том же источнике.',
      },
      same_source_phone: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicate' },
        description:
          'Доступные резюме того же источника с совпадающим телефоном.',
      },
      other_source_phone: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicate' },
        description:
          'Доступные резюме другого источника с совпадающим телефоном.',
      },
    },
    required: ['external_id', 'other_source_phone', 'same_source_phone'],
  },
  ClientResumeDuplicatesRequest: {
    type: 'object',
    properties: {
      external_id: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicateRequest' },
        description: 'Доступные записи с тем же внешним ID в том же источнике.',
      },
      same_source_phone: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicateRequest' },
        description:
          'Доступные резюме того же источника с совпадающим телефоном.',
      },
      other_source_phone: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicateRequest' },
        description:
          'Доступные резюме другого источника с совпадающим телефоном.',
      },
    },
    required: ['external_id', 'other_source_phone', 'same_source_phone'],
    additionalProperties: false,
  },
  ClientResumeRead: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source373Enum' }],
        readOnly: true,
        title: 'Источник',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      external_id: {
        type: 'string',
        readOnly: true,
        title: 'Внешний идентификатор',
        description: 'Идентификатор резюме на сайте-источнике.',
      },
      full_name: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'ФИО',
        description: 'Имя кандидата; null, если не указано.',
      },
      job_title: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Желаемая должность',
        description: 'Желаемая должность кандидата; null, если не указана.',
      },
      age: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        title: 'Возраст',
        description: 'Возраст кандидата в годах; null, если не указан.',
      },
      gender: {
        readOnly: true,
        nullable: true,
        title: 'Пол',
        oneOf: [
          { $ref: '#/components/schemas/GenderEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
        description: 'Пол кандидата: male, female или null, если не указан.',
      },
      photo_url: {
        type: 'string',
        format: 'uri',
        nullable: true,
        readOnly: true,
        description: 'URL загруженной фотографии или фотографии из источника.',
      },
      phone: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Номер телефона',
        description: 'Телефон кандидата; null, если он не указан.',
      },
      residence_city: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Город проживания',
        description:
          'Текстовый город проживания кандидата; может отсутствовать.',
      },
      search_city_id: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        description:
          'ID нашего города, в выдаче которого найдено резюме, или null.',
      },
      work_locations: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Желаемые места работы',
        description: 'Желаемые места работы кандидата; null, если не указаны.',
      },
      work_experience: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Опыт работы',
        description: 'Текст опыта работы кандидата; null, если не указан.',
      },
      education: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Образование',
        description: 'Текст об образовании кандидата; null, если не указан.',
      },
      is_trash: {
        type: 'boolean',
        readOnly: true,
        title: 'В корзине',
        description: 'Находится ли резюме в корзине.',
      },
      created_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата и время создания',
        description: 'Дата и время создания записи.',
      },
      filled_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время заполнения',
        description:
          'Время заполнения резюме обработчиком; null, если оно ещё не заполнено.',
      },
      claimed_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время взятия в обработку',
        description:
          'Время взятия резюме в обработку; null, если оно ещё не бралось.',
      },
      accepted_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время одобрения',
        description:
          'Время одобрения и публикации резюме; null, если оно не одобрено.',
      },
      visible_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        description: 'Дата публикации резюме для сортировки.',
      },
      note: {
        allOf: [{ $ref: '#/components/schemas/ClientPersonalNote' }],
        readOnly: true,
        description:
          'Личные данные текущего пользователя; для нового контакта статус new.',
      },
      duplicates: {
        allOf: [{ $ref: '#/components/schemas/ClientResumeDuplicates' }],
        readOnly: true,
        description:
          'Другие доступные резюме с совпадающим телефоном из Work.ua и Robota.ua.',
      },
    },
    required: [
      'accepted_at',
      'age',
      'claimed_at',
      'created_at',
      'duplicates',
      'education',
      'external_id',
      'filled_at',
      'full_name',
      'gender',
      'id',
      'is_trash',
      'job_title',
      'note',
      'phone',
      'photo_url',
      'residence_city',
      'search_city_id',
      'source',
      'visible_at',
      'work_experience',
      'work_locations',
    ],
  },
  ClientResumeReadRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  CurrentUser: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: {
        type: 'string',
        title: 'Имя',
        maxLength: 150,
        description: 'Имя пользователя.',
      },
      last_name: {
        type: 'string',
        title: 'Фамилия',
        maxLength: 150,
        description: 'Фамилия пользователя.',
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_active: {
        type: 'boolean',
        title: 'Активный',
        description:
          'Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      is_superuser: {
        type: 'boolean',
        title: 'Статус суперпользователя',
        description:
          'Указывает, что пользователь имеет все права без явного их назначения.',
      },
      date_joined: {
        type: 'string',
        format: 'date-time',
        title: 'Дата регистрации',
        description: 'Дата и время создания аккаунта.',
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Последний вход',
        description:
          'Дата и время последнего входа или null, если вход не записан.',
      },
      groups: {
        type: 'array',
        items: { type: 'string', title: 'Имя' },
        readOnly: true,
        description:
          'Группы пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      user_permissions: {
        type: 'array',
        items: { type: 'string' },
        readOnly: true,
        description:
          'Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      active_subscriptions: {
        type: 'array',
        items: { $ref: '#/components/schemas/ActiveSubscription' },
        readOnly: true,
        description: 'Действующие подписки пользователя на источники резюме.',
      },
    },
    required: [
      'active_subscriptions',
      'groups',
      'id',
      'user_permissions',
      'username',
    ],
  },
  CurrentUserRequest: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: {
        type: 'string',
        title: 'Имя',
        maxLength: 150,
        description: 'Имя пользователя.',
      },
      last_name: {
        type: 'string',
        title: 'Фамилия',
        maxLength: 150,
        description: 'Фамилия пользователя.',
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_active: {
        type: 'boolean',
        title: 'Активный',
        description:
          'Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      is_superuser: {
        type: 'boolean',
        title: 'Статус суперпользователя',
        description:
          'Указывает, что пользователь имеет все права без явного их назначения.',
      },
      date_joined: {
        type: 'string',
        format: 'date-time',
        title: 'Дата регистрации',
        description: 'Дата и время создания аккаунта.',
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Последний вход',
        description:
          'Дата и время последнего входа или null, если вход не записан.',
      },
    },
    required: ['username'],
    additionalProperties: false,
  },
  GenderEnum: {
    enum: ['male', 'female'],
    type: 'string',
    description: '* `male` - Мужской\n* `female` - Женский',
  },
  GenderEnumRequest: {
    enum: ['male', 'female'],
    type: 'string',
    description: '* `male` - Мужской\n* `female` - Женский',
  },
  ImportedResumeConflict: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  ImportedResumeConflictRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  ImportedResumeNotFound: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  ImportedResumeNotFoundRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  ImportedResumeSourceError: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  ImportedResumeSourceErrorRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  Login: { type: 'object', properties: {}, required: [] },
  LoginRequest: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        writeOnly: true,
        description: 'Логин пользователя.',
      },
      password: {
        type: 'string',
        writeOnly: true,
        description: 'Пароль пользователя.',
      },
    },
    required: ['password', 'username'],
    additionalProperties: false,
  },
  NullEnum: { enum: [null] },
  NullEnumRequest: { enum: [null] },
  PaginatedAdminAuditLogList: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminAuditLog' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
  },
  PaginatedAdminAuditLogListRequest: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminAuditLogRequest' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
    additionalProperties: false,
  },
  PaginatedCallNotificationList: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/CallNotification' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
  },
  PaginatedCallNotificationListRequest: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/CallNotificationRequest' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
    additionalProperties: false,
  },
  PaginatedClientResumeReadList: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeRead' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
  },
  PaginatedClientResumeReadListRequest: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeReadRequest' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
    additionalProperties: false,
  },
  PaginatedParserInstanceStatusList: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ParserInstanceStatus' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
  },
  PaginatedParserInstanceStatusListRequest: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ParserInstanceStatusRequest' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
    additionalProperties: false,
  },
  PaginatedResumeReadList: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeRead' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
  },
  PaginatedResumeReadListRequest: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeReadRequest' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
    additionalProperties: false,
  },
  PaginatedRobotaAccountList: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/RobotaAccount' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
  },
  PaginatedRobotaAccountListRequest: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/RobotaAccountRequest' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
    additionalProperties: false,
  },
  PaginatedScheduledCallList: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ScheduledCall' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
  },
  PaginatedScheduledCallListRequest: {
    type: 'object',
    required: [
      'count',
      'results',
      'total_pages',
      'current_page',
      'page_size',
      'items_on_page',
    ],
    properties: {
      count: {
        type: 'integer',
        example: 1,
        description: 'Общее количество записей во всех страницах списка.',
      },
      next: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на следующую страницу или null, если её нет.',
      },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
        description: 'Ссылка на предыдущую страницу или null, если её нет.',
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ScheduledCallRequest' },
        description: 'Записи на текущей странице.',
      },
      total_pages: {
        type: 'integer',
        example: 1,
        description: 'Общее количество страниц списка.',
      },
      current_page: {
        type: 'integer',
        example: 1,
        description: 'Номер текущей страницы.',
      },
      page_size: {
        type: 'integer',
        example: 9,
        description: 'Размер страницы: по умолчанию 9, максимум 100 записей.',
      },
      items_on_page: {
        type: 'integer',
        example: 1,
        description: 'Количество записей на текущей странице.',
      },
    },
    additionalProperties: false,
  },
  ParserErrorAccountCounts: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        minimum: 0,
        description: 'Число событий ошибок в этой группе.',
      },
      by_category: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по каждому встретившемуся коду.',
      },
      account_id: {
        type: 'integer',
        nullable: true,
        description: 'ID аккаунта Robota.ua, если сохранён в событии.',
      },
      account_username: {
        type: 'string',
        nullable: true,
        description: 'Логин аккаунта Robota.ua из события.',
      },
    },
    required: ['account_id', 'account_username', 'by_category', 'count'],
  },
  ParserErrorAccountCountsRequest: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        minimum: 0,
        description: 'Число событий ошибок в этой группе.',
      },
      by_category: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по каждому встретившемуся коду.',
      },
      account_id: {
        type: 'integer',
        nullable: true,
        description: 'ID аккаунта Robota.ua, если сохранён в событии.',
      },
      account_username: {
        type: 'string',
        nullable: true,
        description: 'Логин аккаунта Robota.ua из события.',
      },
    },
    required: ['account_id', 'account_username', 'by_category', 'count'],
    additionalProperties: false,
  },
  ParserErrorCityCounts: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        minimum: 0,
        description: 'Число событий ошибок в этой группе.',
      },
      by_category: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по каждому встретившемуся коду.',
      },
      city_id: {
        type: 'integer',
        nullable: true,
        description: 'ID города поиска в нашей базе, если определён.',
      },
      source_city: {
        type: 'string',
        nullable: true,
        description: 'Город в данных источника, если наш ID не определён.',
      },
      name: {
        type: 'string',
        nullable: true,
        description: 'Название города из нашего справочника, если известно.',
      },
    },
    required: ['by_category', 'city_id', 'count', 'name', 'source_city'],
  },
  ParserErrorCityCountsRequest: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        minimum: 0,
        description: 'Число событий ошибок в этой группе.',
      },
      by_category: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по каждому встретившемуся коду.',
      },
      city_id: {
        type: 'integer',
        nullable: true,
        description: 'ID города поиска в нашей базе, если определён.',
      },
      source_city: {
        type: 'string',
        nullable: true,
        description: 'Город в данных источника, если наш ID не определён.',
      },
      name: {
        type: 'string',
        nullable: true,
        description: 'Название города из нашего справочника, если известно.',
      },
    },
    required: ['by_category', 'city_id', 'count', 'name', 'source_city'],
    additionalProperties: false,
  },
  ParserErrorSourceCounts: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        minimum: 0,
        description: 'Число событий ошибок в этой группе.',
      },
      by_category: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по каждому встретившемуся коду.',
      },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source49cEnum' }],
        description:
          'Источник этой группы.\n\n* `work_ua` - work_ua\n* `robota_ua` - robota_ua',
      },
      by_parser_type: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по выбранным типам парсеров.',
      },
      cities: {
        type: 'array',
        items: { $ref: '#/components/schemas/ParserErrorCityCounts' },
        description: 'Разбивка по городам, указанным в событиях.',
      },
      accounts: {
        type: 'array',
        items: { $ref: '#/components/schemas/ParserErrorAccountCounts' },
        description:
          'Разбивка по аккаунтам Robota.ua. У Work.ua массив пустой.',
      },
    },
    required: [
      'accounts',
      'by_category',
      'by_parser_type',
      'cities',
      'count',
      'source',
    ],
  },
  ParserErrorSourceCountsRequest: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        minimum: 0,
        description: 'Число событий ошибок в этой группе.',
      },
      by_category: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по каждому встретившемуся коду.',
      },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source49cEnumRequest' }],
        description:
          'Источник этой группы.\n\n* `work_ua` - work_ua\n* `robota_ua` - robota_ua',
      },
      by_parser_type: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по выбранным типам парсеров.',
      },
      cities: {
        type: 'array',
        items: { $ref: '#/components/schemas/ParserErrorCityCountsRequest' },
        description: 'Разбивка по городам, указанным в событиях.',
      },
      accounts: {
        type: 'array',
        items: { $ref: '#/components/schemas/ParserErrorAccountCountsRequest' },
        description:
          'Разбивка по аккаунтам Robota.ua. У Work.ua массив пустой.',
      },
    },
    required: [
      'accounts',
      'by_category',
      'by_parser_type',
      'cities',
      'count',
      'source',
    ],
    additionalProperties: false,
  },
  ParserErrorStatistics: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        minimum: 0,
        description: 'Число событий ошибок в этой группе.',
      },
      by_category: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по каждому встретившемуся коду.',
      },
      start_at: {
        type: 'string',
        format: 'date-time',
        description: 'Запрошенное начало периода включительно, UTC.',
      },
      end_at: {
        type: 'string',
        format: 'date-time',
        description: 'Запрошенный конец периода исключительно, UTC.',
      },
      sources: {
        type: 'array',
        items: { $ref: '#/components/schemas/ParserErrorSourceCounts' },
        description: 'По одной записи на выбранный источник.',
      },
    },
    required: ['by_category', 'count', 'end_at', 'sources', 'start_at'],
  },
  ParserErrorStatisticsRequest: {
    type: 'object',
    properties: {
      count: {
        type: 'integer',
        minimum: 0,
        description: 'Число событий ошибок в этой группе.',
      },
      by_category: {
        type: 'object',
        additionalProperties: { type: 'integer', minimum: 0 },
        description: 'Количество событий по каждому встретившемуся коду.',
      },
      start_at: {
        type: 'string',
        format: 'date-time',
        description: 'Запрошенное начало периода включительно, UTC.',
      },
      end_at: {
        type: 'string',
        format: 'date-time',
        description: 'Запрошенный конец периода исключительно, UTC.',
      },
      sources: {
        type: 'array',
        items: { $ref: '#/components/schemas/ParserErrorSourceCountsRequest' },
        description: 'По одной записи на выбранный источник.',
      },
    },
    required: ['by_category', 'count', 'end_at', 'sources', 'start_at'],
    additionalProperties: false,
  },
  ParserInstance: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      pid: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        title: 'PID процесса',
        description:
          'PID запущенного процесса. Может измениться при перезапуске.',
      },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source45dEnum' }],
        readOnly: true,
        title: 'Источник',
        description:
          'Сайт, с которым работает парсер.\n\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
      },
      parser_type: {
        allOf: [{ $ref: '#/components/schemas/ParserTypeEnum' }],
        readOnly: true,
        title: 'Тип парсера',
        description:
          'Тип парсера. `city` — города, `resume` — резюме.\n\n* `city` - Города\n* `resume` - Резюме',
      },
      last_heartbeat_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Время последнего сигнала',
        description: 'Время последнего сигнала. В ответе на запуск равно null.',
      },
    },
    required: ['id', 'last_heartbeat_at', 'parser_type', 'pid', 'source'],
  },
  ParserInstanceRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  ParserInstanceCreate: {
    type: 'object',
    properties: {
      source: {
        allOf: [{ $ref: '#/components/schemas/Source45dEnum' }],
        title: 'Источник',
        description:
          'Сайт, с которым работает парсер.\n\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
      },
      parser_type: {
        allOf: [{ $ref: '#/components/schemas/ParserTypeEnum' }],
        title: 'Тип парсера',
        description:
          'Тип парсера. `city` — города, `resume` — резюме.\n\n* `city` - Города\n* `resume` - Резюме',
      },
    },
    required: ['parser_type', 'source'],
  },
  ParserInstanceCreateRequest: {
    type: 'object',
    properties: {
      source: {
        allOf: [{ $ref: '#/components/schemas/Source45dEnumRequest' }],
        title: 'Источник',
        description:
          'Сайт, с которым работает парсер.\n\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
      },
      parser_type: {
        allOf: [{ $ref: '#/components/schemas/ParserTypeEnumRequest' }],
        title: 'Тип парсера',
        description:
          'Тип парсера. `city` — города, `resume` — резюме.\n\n* `city` - Города\n* `resume` - Резюме',
      },
    },
    required: ['parser_type', 'source'],
    additionalProperties: false,
  },
  ParserInstanceError: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  ParserInstanceErrorRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  ParserInstanceStatus: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      pid: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        title: 'PID процесса',
        description:
          'PID запущенного процесса. Может измениться при перезапуске.',
      },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source45dEnum' }],
        readOnly: true,
        title: 'Источник',
        description:
          'Сайт, с которым работает парсер.\n\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
      },
      parser_type: {
        allOf: [{ $ref: '#/components/schemas/ParserTypeEnum' }],
        readOnly: true,
        title: 'Тип парсера',
        description:
          'Тип парсера. `city` — города, `resume` — резюме.\n\n* `city` - Города\n* `resume` - Резюме',
      },
      last_heartbeat_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Время последнего сигнала',
        description: 'Время последнего сигнала или null до первого сигнала.',
      },
      started_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Время запуска процесса',
        description: 'Время запуска текущего процесса, если известно.',
      },
      status: {
        allOf: [{ $ref: '#/components/schemas/ParserInstanceStatusEnum' }],
        readOnly: true,
        description: 'Состояние процесса в момент запроса.',
      },
    },
    required: [
      'id',
      'last_heartbeat_at',
      'parser_type',
      'pid',
      'source',
      'started_at',
      'status',
    ],
  },
  ParserInstanceStatusRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  ParserInstanceStatusEnum: {
    enum: ['starting', 'running', 'unresponsive', 'stopped', 'unknown'],
    type: 'string',
    description:
      '* `starting` - starting\n* `running` - running\n* `unresponsive` - unresponsive\n* `stopped` - stopped\n* `unknown` - unknown',
  },
  ParserInstanceStatusEnumRequest: {
    enum: ['starting', 'running', 'unresponsive', 'stopped', 'unknown'],
    type: 'string',
    description:
      '* `starting` - starting\n* `running` - running\n* `unresponsive` - unresponsive\n* `stopped` - stopped\n* `unknown` - unknown',
  },
  ParserTypeEnum: {
    enum: ['city', 'resume'],
    type: 'string',
    description: '* `city` - Города\n* `resume` - Резюме',
  },
  ParserTypeEnumRequest: {
    enum: ['city', 'resume'],
    type: 'string',
    description: '* `city` - Города\n* `resume` - Резюме',
  },
  PatchedAdminUserManage: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: {
        type: 'string',
        title: 'Имя',
        maxLength: 150,
        description: 'Имя пользователя.',
      },
      last_name: {
        type: 'string',
        title: 'Фамилия',
        maxLength: 150,
        description: 'Фамилия пользователя.',
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_active: {
        type: 'boolean',
        title: 'Активный',
        description:
          'Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      is_superuser: {
        type: 'boolean',
        title: 'Статус суперпользователя',
        description:
          'Указывает, что пользователь имеет все права без явного их назначения.',
      },
      groups: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Группы пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      user_permissions: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      date_joined: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата регистрации',
        description: 'Дата и время создания аккаунта.',
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Последний вход',
        description:
          'Дата и время последнего входа или null, если вход не записан.',
      },
    },
    required: [],
  },
  PatchedAdminUserManageRequest: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: {
        type: 'string',
        title: 'Имя',
        maxLength: 150,
        description: 'Имя пользователя.',
      },
      last_name: {
        type: 'string',
        title: 'Фамилия',
        maxLength: 150,
        description: 'Фамилия пользователя.',
      },
      telegram: {
        type: 'string',
        maxLength: 255,
        description:
          'Контакт пользователя в Telegram; пустая строка означает, что он не указан.',
      },
      is_active: {
        type: 'boolean',
        title: 'Активный',
        description:
          'Отметьте, если пользователь должен считаться активным. Уберите эту отметку вместо удаления учётной записи.',
      },
      is_staff: {
        type: 'boolean',
        title: 'Статус персонала',
        description:
          'Отметьте, если пользователь может входить в административную часть сайта.',
      },
      is_superuser: {
        type: 'boolean',
        title: 'Статус суперпользователя',
        description:
          'Указывает, что пользователь имеет все права без явного их назначения.',
      },
      groups: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Группы пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
      user_permissions: {
        type: 'array',
        items: { type: 'integer' },
        description:
          'Индивидуальные разрешения пользователя: ID в административном API, названия в профиле текущего пользователя.',
      },
    },
    required: [],
    additionalProperties: false,
  },
  PatchedCityWrite: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description:
          'Название города в нашей базе; обязательное непустое поле.',
        maxLength: 255,
      },
      is_hidden: {
        type: 'boolean',
        title: 'Скрыт в списке городов администратора',
        description:
          'Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников.',
      },
      work_ua_id: {
        type: 'string',
        description:
          'ID города на сайте Work.ua; пустая строка означает, что он не указан.',
        maxLength: 255,
      },
      work_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана.',
      },
      work_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана.',
      },
      work_ua_enabled: {
        type: 'boolean',
        description:
          'Включена ли обработка города для Work.ua; по умолчанию true.',
      },
      work_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Work.ua',
        description:
          'Признак удалённой работы в настройках города для Work.ua; по умолчанию false.',
      },
      robota_ua_id: {
        type: 'string',
        description:
          'ID города на сайте Robota.ua; пустая строка означает, что он не указан.',
        maxLength: 255,
      },
      robota_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана.',
      },
      robota_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана.',
      },
      robota_ua_enabled: {
        type: 'boolean',
        description:
          'Включена ли обработка города для Robota.ua; по умолчанию true.',
      },
      robota_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Robota.ua',
        description:
          'Признак удалённой работы в настройках города для Robota.ua; по умолчанию false.',
      },
    },
    required: [],
  },
  PatchedCityWriteRequest: {
    type: 'object',
    properties: {
      name: {
        type: 'string',
        description:
          'Название города в нашей базе; обязательное непустое поле.',
        maxLength: 255,
      },
      is_hidden: {
        type: 'boolean',
        title: 'Скрыт в списке городов администратора',
        description:
          'Скрыт ли город в списке администратора; по умолчанию false. Не влияет на активность источников.',
      },
      work_ua_id: {
        type: 'string',
        description:
          'ID города на сайте Work.ua; пустая строка означает, что он не указан.',
        maxLength: 255,
      },
      work_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Work.ua от 14 до 65 лет; null — не задана.',
      },
      work_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Work.ua от 29 до 65 лет; null — не задана.',
      },
      work_ua_enabled: {
        type: 'boolean',
        description:
          'Включена ли обработка города для Work.ua; по умолчанию true.',
      },
      work_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Work.ua',
        description:
          'Признак удалённой работы в настройках города для Work.ua; по умолчанию false.',
      },
      robota_ua_id: {
        type: 'string',
        description:
          'ID города на сайте Robota.ua; пустая строка означает, что он не указан.',
        maxLength: 255,
      },
      robota_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
        description:
          'Нижняя возрастная граница поиска Robota.ua от 14 до 65 лет; null — не задана.',
      },
      robota_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
        description:
          'Верхняя возрастная граница поиска Robota.ua от 29 до 65 лет; null — не задана.',
      },
      robota_ua_enabled: {
        type: 'boolean',
        description:
          'Включена ли обработка города для Robota.ua; по умолчанию true.',
      },
      robota_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Robota.ua',
        description:
          'Признак удалённой работы в настройках города для Robota.ua; по умолчанию false.',
      },
    },
    required: [],
    additionalProperties: false,
  },
  PatchedResumeNote: {
    type: 'object',
    properties: {
      comment: { type: 'string', description: 'Полный текст личной заметки.' },
    },
    required: [],
  },
  PatchedResumeNoteRequest: {
    type: 'object',
    properties: {
      comment: { type: 'string', description: 'Полный текст личной заметки.' },
    },
    required: [],
    additionalProperties: false,
  },
  PatchedResumeStatus: {
    type: 'object',
    properties: {
      status: {
        nullable: true,
        description:
          'Передайте null, чтобы вернуть статус Новый.\n\n* `new` - Новый\n* `no_answer` - Недозвон\n* `callback` - Перезвон (думает)\n* `interview` - Приглашён на собеседование\n* `rejected` - Отказ\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально',
        oneOf: [
          { $ref: '#/components/schemas/StatusEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
      },
    },
    required: [],
  },
  PatchedResumeStatusRequest: {
    type: 'object',
    properties: {
      status: {
        nullable: true,
        description:
          'Передайте null, чтобы вернуть статус Новый.\n\n* `new` - Новый\n* `no_answer` - Недозвон\n* `callback` - Перезвон (думает)\n* `interview` - Приглашён на собеседование\n* `rejected` - Отказ\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально',
        oneOf: [
          { $ref: '#/components/schemas/StatusEnumRequest' },
          { $ref: '#/components/schemas/NullEnumRequest' },
        ],
      },
    },
    required: [],
    additionalProperties: false,
  },
  PatchedResumeUpdate: {
    type: 'object',
    properties: {
      source: {
        allOf: [{ $ref: '#/components/schemas/Source373Enum' }],
        title: 'Источник',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      external_id: {
        type: 'string',
        title: 'Внешний идентификатор',
        description: 'Идентификатор резюме на сайте-источнике.',
      },
      full_name: {
        type: 'string',
        nullable: true,
        title: 'ФИО',
        description: 'Имя кандидата; null, если не указано.',
      },
      job_title: {
        type: 'string',
        nullable: true,
        title: 'Желаемая должность',
        description: 'Желаемая должность кандидата; null, если не указана.',
      },
      age: {
        type: 'integer',
        maximum: 2147483647,
        minimum: 0,
        nullable: true,
        title: 'Возраст',
        description: 'Возраст кандидата в годах; null, если не указан.',
      },
      gender: {
        nullable: true,
        oneOf: [
          { $ref: '#/components/schemas/GenderEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
        description: 'Пол кандидата: male, female или null, если не указан.',
      },
      photo_url: {
        nullable: true,
        title: 'Ссылка на фотографию',
        oneOf: [
          { type: 'string', format: 'uri', maxLength: 200 },
          { type: 'string', maxLength: 0 },
        ],
        description:
          'Ссылка на фотографию из источника; null, если она не указана.',
      },
      photo: {
        type: 'string',
        format: 'binary',
        nullable: true,
        description:
          'Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data.',
      },
      phone: {
        type: 'string',
        nullable: true,
        description:
          'Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс.',
        maxLength: 32,
        pattern: '^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$',
      },
      residence_city: {
        type: 'string',
        nullable: true,
        title: 'Город проживания',
        description:
          'Текстовый город проживания кандидата; может отсутствовать.',
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
      work_locations: {
        type: 'string',
        nullable: true,
        title: 'Желаемые места работы',
        description: 'Желаемые места работы кандидата; null, если не указаны.',
      },
      work_experience: {
        type: 'string',
        nullable: true,
        title: 'Опыт работы',
        description: 'Текст опыта работы кандидата; null, если не указан.',
      },
      education: {
        type: 'string',
        nullable: true,
        title: 'Образование',
        description: 'Текст об образовании кандидата; null, если не указан.',
      },
      is_trash: {
        type: 'boolean',
        title: 'В корзине',
        description: 'Находится ли резюме в корзине.',
      },
      created_at: {
        type: 'string',
        format: 'date-time',
        description: 'Дата и время создания записи.',
      },
      filled_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время заполнения',
        description:
          'Время заполнения резюме обработчиком; null, если оно ещё не заполнено.',
      },
      claimed_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время взятия в обработку',
        description:
          'Время взятия резюме в обработку; null, если оно ещё не бралось.',
      },
      accepted_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время одобрения',
        description:
          'Время одобрения и публикации резюме; null, если оно не одобрено.',
      },
    },
    required: [],
  },
  PatchedResumeUpdateRequest: {
    type: 'object',
    properties: {
      source: {
        allOf: [{ $ref: '#/components/schemas/Source373EnumRequest' }],
        title: 'Источник',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      external_id: {
        type: 'string',
        title: 'Внешний идентификатор',
        description: 'Идентификатор резюме на сайте-источнике.',
      },
      full_name: {
        type: 'string',
        nullable: true,
        title: 'ФИО',
        description: 'Имя кандидата; null, если не указано.',
      },
      job_title: {
        type: 'string',
        nullable: true,
        title: 'Желаемая должность',
        description: 'Желаемая должность кандидата; null, если не указана.',
      },
      age: {
        type: 'integer',
        maximum: 2147483647,
        minimum: 0,
        nullable: true,
        title: 'Возраст',
        description: 'Возраст кандидата в годах; null, если не указан.',
      },
      gender: {
        nullable: true,
        oneOf: [
          { $ref: '#/components/schemas/GenderEnumRequest' },
          { $ref: '#/components/schemas/NullEnumRequest' },
        ],
        description: 'Пол кандидата: male, female или null, если не указан.',
      },
      photo_url: {
        nullable: true,
        title: 'Ссылка на фотографию',
        oneOf: [
          { type: 'string', format: 'uri', maxLength: 200 },
          { type: 'string', maxLength: 0 },
        ],
        description:
          'Ссылка на фотографию из источника; null, если она не указана.',
      },
      photo: {
        type: 'string',
        format: 'binary',
        nullable: true,
        description:
          'Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data.',
      },
      phone: {
        type: 'string',
        nullable: true,
        description:
          'Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс.',
        maxLength: 32,
        pattern: '^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$',
      },
      residence_city: {
        type: 'string',
        nullable: true,
        title: 'Город проживания',
        description:
          'Текстовый город проживания кандидата; может отсутствовать.',
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
      work_locations: {
        type: 'string',
        nullable: true,
        title: 'Желаемые места работы',
        description: 'Желаемые места работы кандидата; null, если не указаны.',
      },
      work_experience: {
        type: 'string',
        nullable: true,
        title: 'Опыт работы',
        description: 'Текст опыта работы кандидата; null, если не указан.',
      },
      education: {
        type: 'string',
        nullable: true,
        title: 'Образование',
        description: 'Текст об образовании кандидата; null, если не указан.',
      },
      is_trash: {
        type: 'boolean',
        title: 'В корзине',
        description: 'Находится ли резюме в корзине.',
      },
      created_at: {
        type: 'string',
        format: 'date-time',
        description: 'Дата и время создания записи.',
      },
      filled_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время заполнения',
        description:
          'Время заполнения резюме обработчиком; null, если оно ещё не заполнено.',
      },
      claimed_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время взятия в обработку',
        description:
          'Время взятия резюме в обработку; null, если оно ещё не бралось.',
      },
      accepted_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время одобрения',
        description:
          'Время одобрения и публикации резюме; null, если оно не одобрено.',
      },
    },
    required: [],
    additionalProperties: false,
  },
  PatchedRobotaAccountCreate: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        description: 'Логин аккаунта Robota.ua.',
        maxLength: 255,
      },
    },
    required: [],
  },
  PatchedRobotaAccountCreateRequest: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        description: 'Логин аккаунта Robota.ua.',
        maxLength: 255,
      },
      password: {
        type: 'string',
        writeOnly: true,
        description: 'Пароль аккаунта Robota.ua. В ответе API отсутствует.',
        maxLength: 255,
      },
    },
    required: [],
    additionalProperties: false,
  },
  ResumeApprove: {
    type: 'object',
    properties: {
      phone: {
        type: 'string',
        description:
          'Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс.',
        maxLength: 32,
        pattern: '^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$',
      },
      gender: {
        nullable: true,
        description:
          'Пол кандидата: male, female или null, если не указан.\n\n* `male` - Мужской\n* `female` - Женский',
        oneOf: [
          { $ref: '#/components/schemas/GenderEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
      },
      photo: {
        type: 'string',
        format: 'binary',
        description:
          'Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data.',
      },
    },
    required: ['phone'],
  },
  ResumeApproveRequest: {
    type: 'object',
    properties: {
      phone: {
        type: 'string',
        description:
          'Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс.',
        maxLength: 32,
        pattern: '^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$',
      },
      gender: {
        nullable: true,
        description:
          'Пол кандидата: male, female или null, если не указан.\n\n* `male` - Мужской\n* `female` - Женский',
        oneOf: [
          { $ref: '#/components/schemas/GenderEnumRequest' },
          { $ref: '#/components/schemas/NullEnumRequest' },
        ],
      },
      photo: {
        type: 'string',
        format: 'binary',
        description:
          'Фотография JPEG, PNG или WebP размером до 50 МБ. Передаётся в multipart/form-data.',
      },
    },
    required: ['phone'],
    additionalProperties: false,
  },
  ResumeCityCount: {
    type: 'object',
    properties: {
      residence_city: {
        type: 'string',
        nullable: true,
        description:
          'Текстовый город проживания кандидата; может отсутствовать.',
      },
      new_count: {
        type: 'integer',
        description:
          'Количество новых доступных резюме после отметки просмотра.',
      },
    },
    required: ['new_count', 'residence_city'],
  },
  ResumeCityCountRequest: {
    type: 'object',
    properties: {
      residence_city: {
        type: 'string',
        nullable: true,
        description:
          'Текстовый город проживания кандидата; может отсутствовать.',
      },
      new_count: {
        type: 'integer',
        description:
          'Количество новых доступных резюме после отметки просмотра.',
      },
    },
    required: ['new_count', 'residence_city'],
    additionalProperties: false,
  },
  ResumeCityStatistics: {
    type: 'object',
    properties: {
      new_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи без другого резюме с тем же external_id у того же источника.',
      },
      duplicate_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи с другим резюме с тем же external_id у того же источника.',
      },
      manually_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Резюме, одобренные вручную за период.',
      },
      automatically_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Автоматически одобренные повторные резюме за период.',
      },
      pending_approval: {
        type: 'integer',
        minimum: 0,
        description: 'Созданные за период резюме без одобрения.',
      },
      total_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Ручные и автоматические одобрения в сумме.',
      },
      id: { type: 'integer', minimum: 1, description: 'ID города поиска.' },
      name: { type: 'string', description: 'Название города.' },
    },
    required: [
      'automatically_approved',
      'duplicate_count',
      'id',
      'manually_approved',
      'name',
      'new_count',
      'pending_approval',
      'total_approved',
    ],
  },
  ResumeCityStatisticsRequest: {
    type: 'object',
    properties: {
      new_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи без другого резюме с тем же external_id у того же источника.',
      },
      duplicate_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи с другим резюме с тем же external_id у того же источника.',
      },
      manually_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Резюме, одобренные вручную за период.',
      },
      automatically_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Автоматически одобренные повторные резюме за период.',
      },
      pending_approval: {
        type: 'integer',
        minimum: 0,
        description: 'Созданные за период резюме без одобрения.',
      },
      total_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Ручные и автоматические одобрения в сумме.',
      },
      id: { type: 'integer', minimum: 1, description: 'ID города поиска.' },
      name: { type: 'string', description: 'Название города.' },
    },
    required: [
      'automatically_approved',
      'duplicate_count',
      'id',
      'manually_approved',
      'name',
      'new_count',
      'pending_approval',
      'total_approved',
    ],
    additionalProperties: false,
  },
  ResumeCountsAck: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source45dEnum',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      as_of: {
        type: 'string',
        format: 'date-time',
        description:
          'Момент времени, по которому рассчитаны или подтверждаются новые резюме.',
      },
    },
    required: ['as_of', 'source'],
  },
  ResumeCountsAckRequest: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source45dEnumRequest',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      as_of: {
        type: 'string',
        format: 'date-time',
        description:
          'Момент времени, по которому рассчитаны или подтверждаются новые резюме.',
      },
    },
    required: ['as_of', 'source'],
    additionalProperties: false,
  },
  ResumeCountsCheckpoint: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source45dEnum',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      seen_through_at: {
        type: 'string',
        format: 'date-time',
        description:
          'Момент, до которого резюме источника отмечены просмотренными.',
      },
    },
    required: ['seen_through_at', 'source'],
  },
  ResumeCountsCheckpointRequest: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source45dEnumRequest',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      seen_through_at: {
        type: 'string',
        format: 'date-time',
        description:
          'Момент, до которого резюме источника отмечены просмотренными.',
      },
    },
    required: ['seen_through_at', 'source'],
    additionalProperties: false,
  },
  ResumeCreate: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source49cEnum',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      full_name: {
        type: 'string',
        title: 'ФИО',
        description: 'Имя кандидата; null, если не указано.',
      },
      job_title: {
        type: 'string',
        title: 'Желаемая должность',
        description: 'Желаемая должность кандидата; null, если не указана.',
      },
      phone: {
        type: 'string',
        description:
          'Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс.',
        maxLength: 32,
        pattern: '^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$',
      },
      age: {
        type: 'integer',
        maximum: 2147483647,
        minimum: 0,
        nullable: true,
        title: 'Возраст',
        description: 'Возраст кандидата в годах; null, если не указан.',
      },
      residence_city: {
        type: 'string',
        nullable: true,
        title: 'Город проживания',
        description:
          'Текстовый город проживания кандидата; может отсутствовать.',
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
      work_locations: {
        type: 'string',
        nullable: true,
        title: 'Желаемые места работы',
        description: 'Желаемые места работы кандидата; null, если не указаны.',
      },
      work_experience: {
        type: 'string',
        nullable: true,
        title: 'Опыт работы',
        description: 'Текст опыта работы кандидата; null, если не указан.',
      },
      education: {
        type: 'string',
        nullable: true,
        title: 'Образование',
        description: 'Текст об образовании кандидата; null, если не указан.',
      },
    },
    required: ['full_name', 'job_title', 'phone', 'search_city_id', 'source'],
  },
  ResumeCreateRequest: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source49cEnumRequest',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      full_name: {
        type: 'string',
        title: 'ФИО',
        description: 'Имя кандидата; null, если не указано.',
      },
      job_title: {
        type: 'string',
        title: 'Желаемая должность',
        description: 'Желаемая должность кандидата; null, если не указана.',
      },
      phone: {
        type: 'string',
        description:
          'Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс.',
        maxLength: 32,
        pattern: '^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$',
      },
      age: {
        type: 'integer',
        maximum: 2147483647,
        minimum: 0,
        nullable: true,
        title: 'Возраст',
        description: 'Возраст кандидата в годах; null, если не указан.',
      },
      residence_city: {
        type: 'string',
        nullable: true,
        title: 'Город проживания',
        description:
          'Текстовый город проживания кандидата; может отсутствовать.',
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
      work_locations: {
        type: 'string',
        nullable: true,
        title: 'Желаемые места работы',
        description: 'Желаемые места работы кандидата; null, если не указаны.',
      },
      work_experience: {
        type: 'string',
        nullable: true,
        title: 'Опыт работы',
        description: 'Текст опыта работы кандидата; null, если не указан.',
      },
      education: {
        type: 'string',
        nullable: true,
        title: 'Образование',
        description: 'Текст об образовании кандидата; null, если не указан.',
      },
    },
    required: ['full_name', 'job_title', 'phone', 'search_city_id', 'source'],
    additionalProperties: false,
  },
  ResumeImport: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source49cEnum',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      external_id: {
        type: 'string',
        description: 'Идентификатор резюме на сайте-источнике.',
      },
      phone: {
        type: 'string',
        description:
          'Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс.',
        maxLength: 32,
        pattern: '^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$',
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
    },
    required: ['external_id', 'phone', 'search_city_id', 'source'],
  },
  ResumeImportRequest: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source49cEnumRequest',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      external_id: {
        type: 'string',
        description: 'Идентификатор резюме на сайте-источнике.',
      },
      phone: {
        type: 'string',
        description:
          'Номер телефона. Допускаются пробелы, скобки, дефисы и ведущий плюс.',
        maxLength: 32,
        pattern: '^\\+?\\(?[0-9][0-9 ().-]*[0-9]\\)?$',
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
    },
    required: ['external_id', 'phone', 'search_city_id', 'source'],
    additionalProperties: false,
  },
  ResumeNewCounts: {
    type: 'object',
    properties: {
      as_of: {
        type: 'string',
        format: 'date-time',
        description:
          'Момент времени, по которому рассчитаны или подтверждаются новые резюме.',
      },
      sources: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeSourceCount' },
        description: 'Показатели, сгруппированные по источникам.',
      },
    },
    required: ['as_of', 'sources'],
  },
  ResumeNewCountsRequest: {
    type: 'object',
    properties: {
      as_of: {
        type: 'string',
        format: 'date-time',
        description:
          'Момент времени, по которому рассчитаны или подтверждаются новые резюме.',
      },
      sources: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeSourceCountRequest' },
        description: 'Показатели, сгруппированные по источникам.',
      },
    },
    required: ['as_of', 'sources'],
    additionalProperties: false,
  },
  ResumeNotFound: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  ResumeNotFoundRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  ResumeNote: {
    type: 'object',
    properties: {
      comment: { type: 'string', description: 'Полный текст личной заметки.' },
    },
    required: ['comment'],
  },
  ResumeNoteRequest: {
    type: 'object',
    properties: {
      comment: { type: 'string', description: 'Полный текст личной заметки.' },
    },
    required: ['comment'],
    additionalProperties: false,
  },
  ResumeNoteDetail: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  ResumeNoteDetailRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  ResumeNoteValidationErrors: {
    type: 'object',
    properties: {
      comment: {
        type: 'array',
        items: { type: 'string' },
        description: 'Текст личной заметки пользователя к резюме.',
      },
    },
    required: ['comment'],
  },
  ResumeNoteValidationErrorsRequest: {
    type: 'object',
    properties: {
      comment: {
        type: 'array',
        items: { type: 'string' },
        description: 'Текст личной заметки пользователя к резюме.',
      },
    },
    required: ['comment'],
    additionalProperties: false,
  },
  ResumePageNotFound: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  ResumePageNotFoundRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  ResumeProcessingStatistics: {
    type: 'object',
    properties: {
      source: {
        allOf: [{ $ref: '#/components/schemas/Source9eaEnum' }],
        description:
          'Источник, выбранный для отчёта.\n\n* `all` - Оба источника\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
      },
      city_id: {
        type: 'integer',
        nullable: true,
        description: 'ID города поиска или null для всех городов.',
      },
      start_at: {
        type: 'string',
        format: 'date-time',
        description: 'Начало периода включительно, UTC.',
      },
      end_at: {
        type: 'string',
        format: 'date-time',
        description: 'Конец периода исключительно, UTC.',
      },
      resume_count: {
        type: 'integer',
        minimum: 0,
        description: 'Размер выборки.',
      },
      average_seconds: {
        type: 'number',
        format: 'double',
        nullable: true,
        description: 'Среднее время заполнения в секундах.',
      },
    },
    required: [
      'average_seconds',
      'city_id',
      'end_at',
      'resume_count',
      'source',
      'start_at',
    ],
  },
  ResumeProcessingStatisticsRequest: {
    type: 'object',
    properties: {
      source: {
        allOf: [{ $ref: '#/components/schemas/Source9eaEnumRequest' }],
        description:
          'Источник, выбранный для отчёта.\n\n* `all` - Оба источника\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
      },
      city_id: {
        type: 'integer',
        nullable: true,
        description: 'ID города поиска или null для всех городов.',
      },
      start_at: {
        type: 'string',
        format: 'date-time',
        description: 'Начало периода включительно, UTC.',
      },
      end_at: {
        type: 'string',
        format: 'date-time',
        description: 'Конец периода исключительно, UTC.',
      },
      resume_count: {
        type: 'integer',
        minimum: 0,
        description: 'Размер выборки.',
      },
      average_seconds: {
        type: 'number',
        format: 'double',
        nullable: true,
        description: 'Среднее время заполнения в секундах.',
      },
    },
    required: [
      'average_seconds',
      'city_id',
      'end_at',
      'resume_count',
      'source',
      'start_at',
    ],
    additionalProperties: false,
  },
  ResumePurge: {
    type: 'object',
    properties: {
      source: {
        type: 'array',
        items: { $ref: '#/components/schemas/Source49cEnum' },
        description: 'Один или оба источника: work_ua, robota_ua.',
        maxItems: 2,
      },
      created_from: {
        type: 'string',
        format: 'date-time',
        description:
          'Начало периода включительно, ISO 8601. Без поля удаляются все неодобренные резюме.',
      },
    },
    required: ['source'],
  },
  ResumePurgeRequest: {
    type: 'object',
    properties: {
      source: {
        type: 'array',
        items: { $ref: '#/components/schemas/Source49cEnumRequest' },
        description: 'Один или оба источника: work_ua, robota_ua.',
        maxItems: 2,
      },
      created_from: {
        type: 'string',
        format: 'date-time',
        description:
          'Начало периода включительно, ISO 8601. Без поля удаляются все неодобренные резюме.',
      },
    },
    required: ['source'],
    additionalProperties: false,
  },
  ResumePurgeResult: {
    type: 'object',
    properties: {
      source: {
        type: 'array',
        items: { $ref: '#/components/schemas/Source49cEnum' },
        description: 'Список источников, выбранных для удаления резюме.',
      },
      created_from: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        description:
          'Начало периода создания резюме включительно; null означает отсутствие нижней границы.',
      },
      created_until: {
        type: 'string',
        format: 'date-time',
        description: 'Верхняя граница периода создания резюме, не включается.',
      },
      deleted: {
        type: 'integer',
        minimum: 0,
        description: 'Количество удалённых резюме.',
      },
    },
    required: ['created_from', 'created_until', 'deleted', 'source'],
  },
  ResumePurgeResultRequest: {
    type: 'object',
    properties: {
      source: {
        type: 'array',
        items: { $ref: '#/components/schemas/Source49cEnumRequest' },
        description: 'Список источников, выбранных для удаления резюме.',
      },
      created_from: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        description:
          'Начало периода создания резюме включительно; null означает отсутствие нижней границы.',
      },
      created_until: {
        type: 'string',
        format: 'date-time',
        description: 'Верхняя граница периода создания резюме, не включается.',
      },
      deleted: {
        type: 'integer',
        minimum: 0,
        description: 'Количество удалённых резюме.',
      },
    },
    required: ['created_from', 'created_until', 'deleted', 'source'],
    additionalProperties: false,
  },
  ResumeRead: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source373Enum' }],
        readOnly: true,
        title: 'Источник',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      external_id: {
        type: 'string',
        readOnly: true,
        title: 'Внешний идентификатор',
        description: 'Идентификатор резюме на сайте-источнике.',
      },
      full_name: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'ФИО',
        description: 'Имя кандидата; null, если не указано.',
      },
      job_title: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Желаемая должность',
        description: 'Желаемая должность кандидата; null, если не указана.',
      },
      age: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        title: 'Возраст',
        description: 'Возраст кандидата в годах; null, если не указан.',
      },
      gender: {
        readOnly: true,
        nullable: true,
        title: 'Пол',
        oneOf: [
          { $ref: '#/components/schemas/GenderEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
        description: 'Пол кандидата: male, female или null, если не указан.',
      },
      photo_url: {
        type: 'string',
        format: 'uri',
        nullable: true,
        readOnly: true,
        description: 'URL загруженной фотографии или фотографии из источника.',
      },
      phone: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Номер телефона',
        description: 'Телефон кандидата; null, если он не указан.',
      },
      residence_city: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Город проживания',
        description:
          'Текстовый город проживания кандидата; может отсутствовать.',
      },
      search_city_id: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        description:
          'ID нашего города, в выдаче которого найдено резюме, или null.',
      },
      work_locations: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Желаемые места работы',
        description: 'Желаемые места работы кандидата; null, если не указаны.',
      },
      work_experience: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Опыт работы',
        description: 'Текст опыта работы кандидата; null, если не указан.',
      },
      education: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Образование',
        description: 'Текст об образовании кандидата; null, если не указан.',
      },
      is_trash: {
        type: 'boolean',
        readOnly: true,
        title: 'В корзине',
        description: 'Находится ли резюме в корзине.',
      },
      created_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата и время создания',
        description: 'Дата и время создания записи.',
      },
      filled_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время заполнения',
        description:
          'Время заполнения резюме обработчиком; null, если оно ещё не заполнено.',
      },
      claimed_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время взятия в обработку',
        description:
          'Время взятия резюме в обработку; null, если оно ещё не бралось.',
      },
      accepted_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время одобрения',
        description:
          'Время одобрения и публикации резюме; null, если оно не одобрено.',
      },
    },
    required: [
      'accepted_at',
      'age',
      'claimed_at',
      'created_at',
      'education',
      'external_id',
      'filled_at',
      'full_name',
      'gender',
      'id',
      'is_trash',
      'job_title',
      'phone',
      'photo_url',
      'residence_city',
      'search_city_id',
      'source',
      'work_experience',
      'work_locations',
    ],
  },
  ResumeReadRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  ResumeRejectConflict: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  ResumeRejectConflictRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  ResumeSourceCount: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source45dEnum',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      new_count: {
        type: 'integer',
        description:
          'Количество новых доступных резюме после отметки просмотра.',
      },
      cities: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeCityCount' },
        description: 'Разбивка показателей по городам.',
      },
    },
    required: ['cities', 'new_count', 'source'],
  },
  ResumeSourceCountRequest: {
    type: 'object',
    properties: {
      source: {
        $ref: '#/components/schemas/Source45dEnumRequest',
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      new_count: {
        type: 'integer',
        description:
          'Количество новых доступных резюме после отметки просмотра.',
      },
      cities: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeCityCountRequest' },
        description: 'Разбивка показателей по городам.',
      },
    },
    required: ['cities', 'new_count', 'source'],
    additionalProperties: false,
  },
  ResumeSourceStatistics: {
    type: 'object',
    properties: {
      new_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи без другого резюме с тем же external_id у того же источника.',
      },
      duplicate_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи с другим резюме с тем же external_id у того же источника.',
      },
      manually_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Резюме, одобренные вручную за период.',
      },
      automatically_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Автоматически одобренные повторные резюме за период.',
      },
      pending_approval: {
        type: 'integer',
        minimum: 0,
        description: 'Созданные за период резюме без одобрения.',
      },
      total_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Ручные и автоматические одобрения в сумме.',
      },
      source: {
        $ref: '#/components/schemas/Source45dEnum',
        description: 'Источник статистики; all означает оба источника.',
      },
      cities: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeCityStatistics' },
        description: 'Статистика активных городов источника.',
      },
    },
    required: [
      'automatically_approved',
      'cities',
      'duplicate_count',
      'manually_approved',
      'new_count',
      'pending_approval',
      'source',
      'total_approved',
    ],
  },
  ResumeSourceStatisticsRequest: {
    type: 'object',
    properties: {
      new_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи без другого резюме с тем же external_id у того же источника.',
      },
      duplicate_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи с другим резюме с тем же external_id у того же источника.',
      },
      manually_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Резюме, одобренные вручную за период.',
      },
      automatically_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Автоматически одобренные повторные резюме за период.',
      },
      pending_approval: {
        type: 'integer',
        minimum: 0,
        description: 'Созданные за период резюме без одобрения.',
      },
      total_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Ручные и автоматические одобрения в сумме.',
      },
      source: {
        $ref: '#/components/schemas/Source45dEnumRequest',
        description: 'Источник статистики; all означает оба источника.',
      },
      cities: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeCityStatisticsRequest' },
        description: 'Статистика активных городов источника.',
      },
    },
    required: [
      'automatically_approved',
      'cities',
      'duplicate_count',
      'manually_approved',
      'new_count',
      'pending_approval',
      'source',
      'total_approved',
    ],
    additionalProperties: false,
  },
  ResumeStatistics: {
    type: 'object',
    properties: {
      new_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи без другого резюме с тем же external_id у того же источника.',
      },
      duplicate_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи с другим резюме с тем же external_id у того же источника.',
      },
      manually_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Резюме, одобренные вручную за период.',
      },
      automatically_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Автоматически одобренные повторные резюме за период.',
      },
      pending_approval: {
        type: 'integer',
        minimum: 0,
        description: 'Созданные за период резюме без одобрения.',
      },
      total_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Ручные и автоматические одобрения в сумме.',
      },
      source: {
        $ref: '#/components/schemas/Source9eaEnum',
        description: 'Источник статистики; all означает оба источника.',
      },
      start_at: {
        type: 'string',
        format: 'date-time',
        description: 'Начало интервала включительно, дата и время в ISO 8601.',
      },
      end_at: {
        type: 'string',
        format: 'date-time',
        description: 'Конец интервала исключительно, дата и время в ISO 8601.',
      },
      sources: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeSourceStatistics' },
        description: 'Статистика по источникам и их активным городам.',
      },
    },
    required: [
      'automatically_approved',
      'duplicate_count',
      'end_at',
      'manually_approved',
      'new_count',
      'pending_approval',
      'source',
      'sources',
      'start_at',
      'total_approved',
    ],
  },
  ResumeStatisticsRequest: {
    type: 'object',
    properties: {
      new_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи без другого резюме с тем же external_id у того же источника.',
      },
      duplicate_count: {
        type: 'integer',
        minimum: 0,
        description:
          'Записи с другим резюме с тем же external_id у того же источника.',
      },
      manually_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Резюме, одобренные вручную за период.',
      },
      automatically_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Автоматически одобренные повторные резюме за период.',
      },
      pending_approval: {
        type: 'integer',
        minimum: 0,
        description: 'Созданные за период резюме без одобрения.',
      },
      total_approved: {
        type: 'integer',
        minimum: 0,
        description: 'Ручные и автоматические одобрения в сумме.',
      },
      source: {
        $ref: '#/components/schemas/Source9eaEnumRequest',
        description: 'Источник статистики; all означает оба источника.',
      },
      start_at: {
        type: 'string',
        format: 'date-time',
        description: 'Начало интервала включительно, дата и время в ISO 8601.',
      },
      end_at: {
        type: 'string',
        format: 'date-time',
        description: 'Конец интервала исключительно, дата и время в ISO 8601.',
      },
      sources: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeSourceStatisticsRequest' },
        description: 'Статистика по источникам и их активным городам.',
      },
    },
    required: [
      'automatically_approved',
      'duplicate_count',
      'end_at',
      'manually_approved',
      'new_count',
      'pending_approval',
      'source',
      'sources',
      'start_at',
      'total_approved',
    ],
    additionalProperties: false,
  },
  ResumeStatusResponse: {
    type: 'object',
    properties: {
      status: {
        allOf: [{ $ref: '#/components/schemas/StatusEnum' }],
        description:
          'Личный статус контакта.\n\n* `new` - Новый\n* `no_answer` - Недозвон\n* `callback` - Перезвон (думает)\n* `interview` - Приглашён на собеседование\n* `rejected` - Отказ\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально',
      },
    },
    required: ['status'],
  },
  ResumeStatusResponseRequest: {
    type: 'object',
    properties: {
      status: {
        allOf: [{ $ref: '#/components/schemas/StatusEnumRequest' }],
        description:
          'Личный статус контакта.\n\n* `new` - Новый\n* `no_answer` - Недозвон\n* `callback` - Перезвон (думает)\n* `interview` - Приглашён на собеседование\n* `rejected` - Отказ\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально',
      },
    },
    required: ['status'],
    additionalProperties: false,
  },
  ResumeStatusValidationErrors: {
    type: 'object',
    properties: {
      status: {
        type: 'array',
        items: { type: 'string' },
        description: 'Личный статус пользователя для резюме.',
      },
    },
    required: ['status'],
  },
  ResumeStatusValidationErrorsRequest: {
    type: 'object',
    properties: {
      status: {
        type: 'array',
        items: { type: 'string' },
        description: 'Личный статус пользователя для резюме.',
      },
    },
    required: ['status'],
    additionalProperties: false,
  },
  ResumeTrashConflict: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  ResumeTrashConflictRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  RobotaAccount: {
    type: 'object',
    properties: {
      id: {
        type: 'integer',
        readOnly: true,
        description: 'Идентификатор записи в базе сервиса.',
      },
      username: {
        type: 'string',
        readOnly: true,
        description: 'Логин аккаунта Robota.ua.',
      },
      authorized_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        description: 'Дата последнего сохранения JWT, если известна.',
        nullable: true,
      },
    },
    required: ['authorized_at', 'id', 'username'],
  },
  RobotaAccountRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  RobotaAccountCreate: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        description: 'Логин аккаунта Robota.ua.',
        maxLength: 255,
      },
    },
    required: ['username'],
  },
  RobotaAccountCreateRequest: {
    type: 'object',
    properties: {
      username: {
        type: 'string',
        description: 'Логин аккаунта Robota.ua.',
        maxLength: 255,
      },
      password: {
        type: 'string',
        writeOnly: true,
        description: 'Пароль аккаунта Robota.ua. В ответе API отсутствует.',
        maxLength: 255,
      },
    },
    required: ['password', 'username'],
    additionalProperties: false,
  },
  RobotaAccountError: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
  },
  RobotaAccountErrorRequest: {
    type: 'object',
    properties: {
      detail: {
        type: 'string',
        description: 'Описание результата или ошибки.',
      },
    },
    required: ['detail'],
    additionalProperties: false,
  },
  ScheduledCall: {
    type: 'object',
    properties: {
      resume_id: {
        type: 'integer',
        readOnly: true,
        description: 'ID резюме в базе сервиса.',
      },
      full_name: {
        type: 'string',
        readOnly: true,
        nullable: true,
        description: 'Имя кандидата; null, если не указано.',
      },
      job_title: {
        type: 'string',
        readOnly: true,
        nullable: true,
        description: 'Желаемая должность кандидата; null, если не указана.',
      },
      call_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        description:
          'Дата и время личного созвона; null означает, что созвон не назначен или удаляется.',
      },
      source: {
        type: 'string',
        readOnly: true,
        description:
          'Источник: work_ua или robota_ua; допустимые значения зависят от операции.',
      },
      phone: {
        type: 'string',
        readOnly: true,
        nullable: true,
        description: 'Телефон кандидата; null, если он не указан.',
      },
      residence_city: {
        type: 'string',
        readOnly: true,
        nullable: true,
        description:
          'Текстовый город проживания кандидата; может отсутствовать.',
      },
    },
    required: [
      'call_at',
      'full_name',
      'job_title',
      'phone',
      'residence_city',
      'resume_id',
      'source',
    ],
  },
  ScheduledCallRequest: {
    type: 'object',
    properties: {},
    required: [],
    additionalProperties: false,
  },
  Source373Enum: {
    enum: ['work_ua', 'robota_ua', 'manual'],
    type: 'string',
    description:
      '* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua\n* `manual` - Добавлено вручную',
  },
  Source373EnumRequest: {
    enum: ['work_ua', 'robota_ua', 'manual'],
    type: 'string',
    description:
      '* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua\n* `manual` - Добавлено вручную',
  },
  Source45dEnum: {
    enum: ['work_ua', 'robota_ua'],
    type: 'string',
    description: '* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
  },
  Source45dEnumRequest: {
    enum: ['work_ua', 'robota_ua'],
    type: 'string',
    description: '* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
  },
  Source49cEnum: {
    enum: ['work_ua', 'robota_ua'],
    type: 'string',
    description: '* `work_ua` - work_ua\n* `robota_ua` - robota_ua',
  },
  Source49cEnumRequest: {
    enum: ['work_ua', 'robota_ua'],
    type: 'string',
    description: '* `work_ua` - work_ua\n* `robota_ua` - robota_ua',
  },
  Source9eaEnum: {
    enum: ['all', 'work_ua', 'robota_ua'],
    type: 'string',
    description:
      '* `all` - Оба источника\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
  },
  Source9eaEnumRequest: {
    enum: ['all', 'work_ua', 'robota_ua'],
    type: 'string',
    description:
      '* `all` - Оба источника\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
  },
  StatusEnum: {
    enum: [
      'new',
      'no_answer',
      'callback',
      'interview',
      'rejected',
      'blacklist',
      'wrong_number',
      'not_relevant',
    ],
    type: 'string',
    description:
      '* `new` - Новый\n* `no_answer` - Недозвон\n* `callback` - Перезвон (думает)\n* `interview` - Приглашён на собеседование\n* `rejected` - Отказ\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально',
  },
  StatusEnumRequest: {
    enum: [
      'new',
      'no_answer',
      'callback',
      'interview',
      'rejected',
      'blacklist',
      'wrong_number',
      'not_relevant',
    ],
    type: 'string',
    description:
      '* `new` - Новый\n* `no_answer` - Недозвон\n* `callback` - Перезвон (думает)\n* `interview` - Приглашён на собеседование\n* `rejected` - Отказ\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально',
  },
  TokenPairResponse: {
    type: 'object',
    properties: {
      access: {
        type: 'string',
        description: 'Access JWT для авторизованных запросов к API.',
      },
      refresh: {
        type: 'string',
        description: 'Refresh JWT для получения нового access-токена.',
      },
    },
    required: ['access', 'refresh'],
  },
  TokenPairResponseRequest: {
    type: 'object',
    properties: {
      access: {
        type: 'string',
        description: 'Access JWT для авторизованных запросов к API.',
      },
      refresh: {
        type: 'string',
        description: 'Refresh JWT для получения нового access-токена.',
      },
    },
    required: ['access', 'refresh'],
    additionalProperties: false,
  },
  TokenRefreshRequest: {
    type: 'object',
    properties: {
      refresh: {
        type: 'string',
        description: 'Refresh JWT для получения нового access-токена.',
      },
    },
    required: ['refresh'],
  },
  TokenRefreshRequestRequest: {
    type: 'object',
    properties: {
      refresh: {
        type: 'string',
        description: 'Refresh JWT для получения нового access-токена.',
      },
    },
    required: ['refresh'],
    additionalProperties: false,
  },
  TokenRefreshResponse: {
    type: 'object',
    properties: {
      access: {
        type: 'string',
        description: 'Access JWT для авторизованных запросов к API.',
      },
    },
    required: ['access'],
  },
  TokenRefreshResponseRequest: {
    type: 'object',
    properties: {
      access: {
        type: 'string',
        description: 'Access JWT для авторизованных запросов к API.',
      },
    },
    required: ['access'],
    additionalProperties: false,
  },
  TokenVerify: { type: 'object', properties: {}, required: [] },
  TokenVerifyRequest: {
    type: 'object',
    properties: {
      token: {
        type: 'string',
        writeOnly: true,
        description: 'JWT, действительность которого необходимо проверить.',
      },
    },
    required: ['token'],
    additionalProperties: false,
  },
};
export const operations: Record<string, OperationSchema> = {
  admin_audit_logs_list: {
    method: 'GET',
    path: '/api/v1/admin/audit-logs/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        end_at: { type: 'string', format: 'date-time' },
        event: {
          enum: [
            'resume.created',
            'resume.imported',
            'resume.pending_deleted',
            'resume.approved',
            'resume.updated',
            'resume.rejected',
            'resume.trashed',
            'user.created',
            'user.updated',
            'user.password_changed',
            'city.created',
            'city.updated',
            'parser_instance.started',
            'parser_instance.deleted',
            'robota_account.created',
            'robota_account.updated',
            'robota_account.deleted',
          ],
          type: 'string',
          minLength: 1,
        },
        object_id: { type: 'integer', minimum: 1 },
        object_type: {
          enum: [
            'resume',
            'resume_collection',
            'city',
            'parser_instance',
            'robota_account',
            'user',
          ],
          type: 'string',
          minLength: 1,
        },
        page: { type: 'integer' },
        page_size: { type: 'integer' },
        request_id: { type: 'string' },
        start_at: { type: 'string', format: 'date-time' },
        user_id: { type: 'integer', minimum: 1 },
        username: { type: 'string', maxLength: 150, minLength: 1 },
      },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/PaginatedAdminAuditLogList' },
      '400': {
        type: 'object',
        additionalProperties: { type: 'array', items: { type: 'string' } },
      },
      '401': { $ref: '#/components/schemas/AdminAuditLogDetailError' },
      '403': { $ref: '#/components/schemas/AdminAuditLogDetailError' },
      '404': { $ref: '#/components/schemas/AdminAuditLogDetailError' },
    },
  },
  admin_cities_list: {
    method: 'GET',
    path: '/api/v1/admin/cities/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        is_hidden: { type: 'boolean' },
        page_size: { type: 'integer' },
        robota_ua_page: { type: 'integer' },
        source: {
          type: 'array',
          items: { type: 'string', enum: ['robota_ua', 'work_ua'] },
        },
        work_ua_page: { type: 'integer' },
      },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': {
        anyOf: [
          {
            type: 'array',
            items: { $ref: '#/components/schemas/AdminCityGroups' },
          },
          { $ref: '#/components/schemas/AdminCityGroups' },
        ],
      },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_cities_create: {
    method: 'POST',
    path: '/api/v1/admin/cities/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/CityWriteRequest' },
    bodyRequired: true,
    responses: {
      '201': { $ref: '#/components/schemas/CityRead' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_cities_retrieve: {
    method: 'GET',
    path: '/api/v1/admin/cities/{id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/CityRead' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/CityNotFound' },
    },
  },
  admin_cities_partial_update: {
    method: 'PATCH',
    path: '/api/v1/admin/cities/{id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: { $ref: '#/components/schemas/PatchedCityWriteRequest' },
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/CityRead' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/CityNotFound' },
    },
  },
  admin_parsers_error_statistics_retrieve: {
    method: 'GET',
    path: '/api/v1/admin/parsers/error-statistics/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        account_id: { type: 'integer', minimum: 1 },
        account_username: { type: 'string', maxLength: 255, minLength: 1 },
        category: { type: 'string', maxLength: 64, minLength: 1 },
        city_id: { type: 'integer', minimum: 1 },
        end_at: { type: 'string', format: 'date-time' },
        parser_type: { enum: ['city', 'resume'], type: 'string', minLength: 1 },
        source: {
          enum: ['all', 'work_ua', 'robota_ua'],
          type: 'string',
          default: 'all',
          minLength: 1,
        },
        start_at: { type: 'string', format: 'date-time' },
      },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ParserErrorStatistics' },
      '400': {
        type: 'object',
        additionalProperties: { type: 'array', items: { type: 'string' } },
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '503': {
        type: 'object',
        properties: { detail: { type: 'string' } },
        required: [],
      },
    },
  },
  admin_parsers_instances_list: {
    method: 'GET',
    path: '/api/v1/admin/parsers/instances/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: { page: { type: 'integer' }, page_size: { type: 'integer' } },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/PaginatedParserInstanceStatusList' },
      '401': { $ref: '#/components/schemas/ParserInstanceError' },
      '403': { $ref: '#/components/schemas/ParserInstanceError' },
      '404': { $ref: '#/components/schemas/ParserInstanceError' },
    },
  },
  admin_parsers_instances_create: {
    method: 'POST',
    path: '/api/v1/admin/parsers/instances/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/ParserInstanceCreateRequest' },
    bodyRequired: true,
    responses: {
      '201': { $ref: '#/components/schemas/ParserInstance' },
      '400': {
        type: 'object',
        additionalProperties: { type: 'array', items: { type: 'string' } },
      },
      '401': { $ref: '#/components/schemas/ParserInstanceError' },
      '403': { $ref: '#/components/schemas/ParserInstanceError' },
      '503': { $ref: '#/components/schemas/ParserInstanceError' },
    },
  },
  admin_parsers_instances_destroy: {
    method: 'DELETE',
    path: '/api/v1/admin/parsers/instances/{instance_id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { instance_id: { type: 'integer' } },
      required: ['instance_id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '204': null,
      '401': { $ref: '#/components/schemas/ParserInstanceError' },
      '403': { $ref: '#/components/schemas/ParserInstanceError' },
      '404': { $ref: '#/components/schemas/ParserInstanceError' },
      '409': { $ref: '#/components/schemas/ParserInstanceError' },
      '503': { $ref: '#/components/schemas/ParserInstanceError' },
    },
  },
  admin_parsers_robota_accounts_list: {
    method: 'GET',
    path: '/api/v1/admin/parsers/robota-accounts/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: { page: { type: 'integer' }, page_size: { type: 'integer' } },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/PaginatedRobotaAccountList' },
      '401': { $ref: '#/components/schemas/RobotaAccountError' },
      '403': { $ref: '#/components/schemas/RobotaAccountError' },
      '404': { $ref: '#/components/schemas/RobotaAccountError' },
    },
  },
  admin_parsers_robota_accounts_create: {
    method: 'POST',
    path: '/api/v1/admin/parsers/robota-accounts/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/RobotaAccountCreateRequest' },
    bodyRequired: true,
    responses: {
      '201': { $ref: '#/components/schemas/RobotaAccount' },
      '400': {
        type: 'object',
        additionalProperties: { type: 'array', items: { type: 'string' } },
      },
      '401': { $ref: '#/components/schemas/RobotaAccountError' },
      '403': { $ref: '#/components/schemas/RobotaAccountError' },
    },
  },
  admin_parsers_robota_accounts_retrieve: {
    method: 'GET',
    path: '/api/v1/admin/parsers/robota-accounts/{account_id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { account_id: { type: 'integer' } },
      required: ['account_id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/RobotaAccount' },
      '401': { $ref: '#/components/schemas/RobotaAccountError' },
      '403': { $ref: '#/components/schemas/RobotaAccountError' },
      '404': { $ref: '#/components/schemas/RobotaAccountError' },
    },
  },
  admin_parsers_robota_accounts_partial_update: {
    method: 'PATCH',
    path: '/api/v1/admin/parsers/robota-accounts/{account_id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { account_id: { type: 'integer' } },
      required: ['account_id'],
    },
    body: { $ref: '#/components/schemas/PatchedRobotaAccountCreateRequest' },
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/RobotaAccount' },
      '400': {
        type: 'object',
        additionalProperties: { type: 'array', items: { type: 'string' } },
      },
      '401': { $ref: '#/components/schemas/RobotaAccountError' },
      '403': { $ref: '#/components/schemas/RobotaAccountError' },
      '404': { $ref: '#/components/schemas/RobotaAccountError' },
    },
  },
  admin_parsers_robota_accounts_destroy: {
    method: 'DELETE',
    path: '/api/v1/admin/parsers/robota-accounts/{account_id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { account_id: { type: 'integer' } },
      required: ['account_id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '204': null,
      '401': { $ref: '#/components/schemas/RobotaAccountError' },
      '403': { $ref: '#/components/schemas/RobotaAccountError' },
      '404': { $ref: '#/components/schemas/RobotaAccountError' },
    },
  },
  admin_resumes_list: {
    method: 'GET',
    path: '/api/v1/admin/resumes/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        accepted: { type: 'boolean' },
        city_id: {
          type: 'array',
          items: {
            type: 'integer',
            maximum: 9223372036854776000,
            minimum: 1,
            format: 'int64',
          },
        },
        filled: { type: 'boolean', default: true },
        is_trash: { type: 'boolean', default: false },
        page: { type: 'integer' },
        page_size: { type: 'integer' },
      },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/PaginatedResumeReadList' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/ResumePageNotFound' },
    },
  },
  admin_resumes_create: {
    method: 'POST',
    path: '/api/v1/admin/resumes/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/ResumeCreateRequest' },
    bodyRequired: true,
    responses: {
      '201': { $ref: '#/components/schemas/ResumeRead' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_resumes_retrieve: {
    method: 'GET',
    path: '/api/v1/admin/resumes/{id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeRead' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/ResumeNotFound' },
    },
  },
  admin_resumes_partial_update: {
    method: 'PATCH',
    path: '/api/v1/admin/resumes/{id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: { $ref: '#/components/schemas/PatchedResumeUpdateRequest' },
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeRead' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/ResumeNotFound' },
    },
  },
  admin_resumes_destroy: {
    method: 'DELETE',
    path: '/api/v1/admin/resumes/{id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '204': null,
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/ResumeNotFound' },
      '409': { $ref: '#/components/schemas/ResumeRejectConflict' },
    },
  },
  admin_resumes_approve_create: {
    method: 'POST',
    path: '/api/v1/admin/resumes/{id}/approve/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: { $ref: '#/components/schemas/ResumeApproveRequest' },
    bodyRequired: true,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeRead' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/ResumeNotFound' },
    },
  },
  admin_resumes_trash_create: {
    method: 'POST',
    path: '/api/v1/admin/resumes/{id}/trash/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeRead' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/ResumeNotFound' },
      '409': { $ref: '#/components/schemas/ResumeTrashConflict' },
    },
  },
  admin_resumes_import_create: {
    method: 'POST',
    path: '/api/v1/admin/resumes/import/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/ResumeImportRequest' },
    bodyRequired: true,
    responses: {
      '201': { $ref: '#/components/schemas/ResumeRead' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/ImportedResumeNotFound' },
      '409': { $ref: '#/components/schemas/ImportedResumeConflict' },
      '502': { $ref: '#/components/schemas/ImportedResumeSourceError' },
    },
  },
  admin_resumes_processing_statistics_retrieve: {
    method: 'GET',
    path: '/api/v1/admin/resumes/processing-statistics/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        city_id: { type: 'integer', minimum: 1 },
        end_at: { type: 'string', format: 'date-time' },
        source: {
          enum: ['all', 'work_ua', 'robota_ua'],
          type: 'string',
          default: 'all',
          minLength: 1,
        },
        start_at: { type: 'string', format: 'date-time' },
      },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeProcessingStatistics' },
      '400': {
        type: 'object',
        additionalProperties: { type: 'array', items: { type: 'string' } },
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_resumes_purge_destroy: {
    method: 'DELETE',
    path: '/api/v1/admin/resumes/purge/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/ResumePurgeRequest' },
    bodyRequired: true,
    responses: {
      '200': { $ref: '#/components/schemas/ResumePurgeResult' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_resumes_statistics_retrieve: {
    method: 'GET',
    path: '/api/v1/admin/resumes/statistics/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        end_at: { type: 'string', format: 'date-time' },
        source: {
          enum: ['all', 'work_ua', 'robota_ua'],
          type: 'string',
          default: 'all',
          minLength: 1,
        },
        start_at: { type: 'string', format: 'date-time' },
      },
      required: ['end_at', 'start_at'],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeStatistics' },
      '400': {
        type: 'object',
        additionalProperties: { type: 'array', items: { type: 'string' } },
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_users_list: {
    method: 'GET',
    path: '/api/v1/admin/users/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        admins_page: { type: 'integer' },
        page_size: { type: 'integer' },
        users_page: { type: 'integer' },
      },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/AdminUserGroups' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_users_create: {
    method: 'POST',
    path: '/api/v1/admin/users/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/AdminUserCreateRequest' },
    bodyRequired: true,
    responses: {
      '201': { $ref: '#/components/schemas/AdminUserManage' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_users_retrieve: {
    method: 'GET',
    path: '/api/v1/admin/users/{id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/AdminUserDetail' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_users_partial_update: {
    method: 'PATCH',
    path: '/api/v1/admin/users/{id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: { $ref: '#/components/schemas/PatchedAdminUserManageRequest' },
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/AdminUserManage' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  admin_users_password_create: {
    method: 'POST',
    path: '/api/v1/admin/users/{id}/password/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: { $ref: '#/components/schemas/AdminUserPasswordRequest' },
    bodyRequired: true,
    responses: {
      '204': null,
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  cities_retrieve: {
    method: 'GET',
    path: '/api/v1/cities/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        page_size: { type: 'integer' },
        robota_ua_page: { type: 'integer' },
        work_ua_page: { type: 'integer' },
      },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ClientCityGroups' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  client_calls_list: {
    method: 'GET',
    path: '/api/v1/client/calls/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: { page: { type: 'integer' }, page_size: { type: 'integer' } },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/PaginatedScheduledCallList' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  client_notifications_list: {
    method: 'GET',
    path: '/api/v1/client/notifications/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: { page: { type: 'integer' }, page_size: { type: 'integer' } },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/PaginatedCallNotificationList' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  client_resumes_list: {
    method: 'GET',
    path: '/api/v1/client/resumes/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        age_from: { type: 'integer', minimum: 0 },
        age_to: { type: 'integer', minimum: 0 },
        city_id: {
          type: 'array',
          items: {
            type: 'integer',
            maximum: 9223372036854776000,
            minimum: 1,
            format: 'int64',
          },
        },
        end_at: { type: 'string', format: 'date-time' },
        gender: { enum: ['male', 'female'], type: 'string', minLength: 1 },
        has_note: { type: 'boolean' },
        ordering: {
          enum: ['newest', 'oldest'],
          type: 'string',
          default: 'newest',
          minLength: 1,
        },
        page: { type: 'integer' },
        page_size: { type: 'integer' },
        source: {
          type: 'array',
          items: {
            enum: ['work_ua', 'robota_ua'],
            type: 'string',
            description: '* `work_ua` - work_ua\n* `robota_ua` - robota_ua',
          },
        },
        start_at: { type: 'string', format: 'date-time' },
        status: {
          type: 'array',
          items: {
            enum: [
              'new',
              'no_answer',
              'callback',
              'interview',
              'rejected',
              'blacklist',
              'wrong_number',
              'not_relevant',
            ],
            type: 'string',
            description:
              '* `new` - Новый\n* `no_answer` - Недозвон\n* `callback` - Перезвон (думает)\n* `interview` - Приглашён на собеседование\n* `rejected` - Отказ\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально',
          },
        },
      },
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/PaginatedClientResumeReadList' },
      '400': { type: 'object', additionalProperties: true },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  client_resumes_retrieve: {
    method: 'GET',
    path: '/api/v1/client/resumes/{id}/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ClientResumeRead' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  client_resumes_call_retrieve: {
    method: 'GET',
    path: '/api/v1/client/resumes/{id}/call/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/CallRead' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  client_resumes_call_update: {
    method: 'PUT',
    path: '/api/v1/client/resumes/{id}/call/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: { $ref: '#/components/schemas/CallWriteRequest' },
    bodyRequired: true,
    responses: {
      '200': { $ref: '#/components/schemas/CallRead' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  client_resumes_call_reminder_read_create: {
    method: 'POST',
    path: '/api/v1/client/resumes/{id}/call-reminder/read/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/CallRead' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  client_resumes_note_retrieve: {
    method: 'GET',
    path: '/api/v1/client/resumes/{id}/note/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeNote' },
      '401': { $ref: '#/components/schemas/ResumeNoteDetail' },
      '404': { $ref: '#/components/schemas/ResumeNoteDetail' },
    },
  },
  client_resumes_note_partial_update: {
    method: 'PATCH',
    path: '/api/v1/client/resumes/{id}/note/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: { $ref: '#/components/schemas/PatchedResumeNoteRequest' },
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeNote' },
      '400': { $ref: '#/components/schemas/ResumeNoteValidationErrors' },
      '401': { $ref: '#/components/schemas/ResumeNoteDetail' },
      '404': { $ref: '#/components/schemas/ResumeNoteDetail' },
    },
  },
  client_resumes_note_destroy: {
    method: 'DELETE',
    path: '/api/v1/client/resumes/{id}/note/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '204': null,
      '401': { $ref: '#/components/schemas/ResumeNoteDetail' },
      '404': { $ref: '#/components/schemas/ResumeNoteDetail' },
    },
  },
  client_resumes_status_retrieve: {
    method: 'GET',
    path: '/api/v1/client/resumes/{id}/status/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeStatusResponse' },
      '401': { $ref: '#/components/schemas/ResumeNoteDetail' },
      '404': { $ref: '#/components/schemas/ResumeNoteDetail' },
    },
  },
  client_resumes_status_partial_update: {
    method: 'PATCH',
    path: '/api/v1/client/resumes/{id}/status/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: { id: { type: 'integer' } },
      required: ['id'],
    },
    body: { $ref: '#/components/schemas/PatchedResumeStatusRequest' },
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeStatusResponse' },
      '400': { $ref: '#/components/schemas/ResumeStatusValidationErrors' },
      '401': { $ref: '#/components/schemas/ResumeNoteDetail' },
      '404': { $ref: '#/components/schemas/ResumeNoteDetail' },
    },
  },
  client_resumes_new_counts_retrieve: {
    method: 'GET',
    path: '/api/v1/client/resumes/new-counts/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeNewCounts' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  client_resumes_new_counts_ack_create: {
    method: 'POST',
    path: '/api/v1/client/resumes/new-counts/ack/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/ResumeCountsAckRequest' },
    bodyRequired: true,
    responses: {
      '200': { $ref: '#/components/schemas/ResumeCountsCheckpoint' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  token_create: {
    method: 'POST',
    path: '/api/v1/token/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/LoginRequest' },
    bodyRequired: true,
    responses: {
      '200': { $ref: '#/components/schemas/TokenPairResponse' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  token_refresh_create: {
    method: 'POST',
    path: '/api/v1/token/refresh/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/TokenRefreshRequestRequest' },
    bodyRequired: true,
    responses: {
      '200': { $ref: '#/components/schemas/TokenRefreshResponse' },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  token_verify_create: {
    method: 'POST',
    path: '/api/v1/token/verify/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: { $ref: '#/components/schemas/TokenVerifyRequest' },
    bodyRequired: true,
    responses: {
      '200': { type: 'object', additionalProperties: false },
      '400': {
        type: 'object',
        additionalProperties: true,
        description: 'Ошибки полей или общая ошибка запроса.',
      },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
  users_me_retrieve: {
    method: 'GET',
    path: '/api/v1/users/me/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    pathParams: {
      type: 'object',
      additionalProperties: false,
      properties: {},
      required: [],
    },
    body: null,
    bodyRequired: false,
    responses: {
      '200': { $ref: '#/components/schemas/CurrentUser' },
      '401': {
        type: 'object',
        properties: {
          detail: { type: 'string', description: 'Описание ошибки запроса.' },
        },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
};
