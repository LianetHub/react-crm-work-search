// Generated from scripts/contracts/openapi.json; do not edit.
// SHA256: fdcfb215ab0d3d8c65fc6e704736b8e5254d7f7c0842bb485b9ac2105d80fb34
import type { Schema, OperationSchema } from '../schema';
export const schemas: Record<string, Schema> = {
  ActiveSubscription: {
    type: 'object',
    properties: {
      id: { type: 'integer', readOnly: true },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source45dEnum' }],
        title: 'Источник',
      },
      starts_at: {
        type: 'string',
        format: 'date-time',
        title: 'Начало подписки',
      },
      ends_at: {
        type: 'string',
        format: 'date-time',
        title: 'Окончание подписки',
      },
      created_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата создания',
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
      },
      starts_at: {
        type: 'string',
        format: 'date-time',
        title: 'Начало подписки',
      },
      ends_at: {
        type: 'string',
        format: 'date-time',
        title: 'Окончание подписки',
      },
    },
    required: ['ends_at', 'source', 'starts_at'],
    additionalProperties: false,
  },
  AdminAuditLog: {
    type: 'object',
    properties: {
      id: { type: 'integer', readOnly: true },
      occurred_at: { type: 'string', format: 'date-time', readOnly: true },
      user: {
        allOf: [{ $ref: '#/components/schemas/AdminAuditLogUser' }],
        readOnly: true,
      },
      event: { type: 'string', readOnly: true, title: 'Событие' },
      object_type: { type: 'string', readOnly: true, title: 'Тип объекта' },
      object_id: { type: 'integer', readOnly: true, title: 'ID объекта' },
      request_id: { type: 'string', readOnly: true },
      body: { readOnly: true, title: 'Данные действия' },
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
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  AdminAuditLogDetailErrorRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
    additionalProperties: false,
  },
  AdminAuditLogUser: {
    type: 'object',
    properties: { id: { type: 'integer' }, username: { type: 'string' } },
    required: ['id', 'username'],
  },
  AdminAuditLogUserRequest: {
    type: 'object',
    properties: { id: { type: 'integer' }, username: { type: 'string' } },
    required: ['id', 'username'],
    additionalProperties: false,
  },
  AdminUser: {
    type: 'object',
    properties: {
      id: { type: 'integer', readOnly: true },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      id: { type: 'integer', readOnly: true },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: { type: 'string', title: 'Имя', maxLength: 150 },
      last_name: { type: 'string', title: 'Фамилия', maxLength: 150 },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      groups: { type: 'array', items: { type: 'integer' } },
      user_permissions: { type: 'array', items: { type: 'integer' } },
      date_joined: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата регистрации',
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Последний вход',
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
      first_name: { type: 'string', title: 'Имя', maxLength: 150 },
      last_name: { type: 'string', title: 'Фамилия', maxLength: 150 },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      groups: { type: 'array', items: { type: 'integer' } },
      user_permissions: { type: 'array', items: { type: 'integer' } },
      password: { type: 'string', writeOnly: true },
    },
    required: ['password', 'username'],
    additionalProperties: false,
  },
  AdminUserDetail: {
    type: 'object',
    properties: {
      id: { type: 'integer', readOnly: true },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      admins: { $ref: '#/components/schemas/AdminUserPage' },
      users: { $ref: '#/components/schemas/AdminUserPage' },
    },
    required: ['admins', 'users'],
  },
  AdminUserGroupsRequest: {
    type: 'object',
    properties: {
      admins: { $ref: '#/components/schemas/AdminUserPageRequest' },
      users: { $ref: '#/components/schemas/AdminUserPageRequest' },
    },
    required: ['admins', 'users'],
    additionalProperties: false,
  },
  AdminUserManage: {
    type: 'object',
    properties: {
      id: { type: 'integer', readOnly: true },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: { type: 'string', title: 'Имя', maxLength: 150 },
      last_name: { type: 'string', title: 'Фамилия', maxLength: 150 },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      groups: { type: 'array', items: { type: 'integer' } },
      user_permissions: { type: 'array', items: { type: 'integer' } },
      date_joined: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата регистрации',
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Последний вход',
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
      first_name: { type: 'string', title: 'Имя', maxLength: 150 },
      last_name: { type: 'string', title: 'Фамилия', maxLength: 150 },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      groups: { type: 'array', items: { type: 'integer' } },
      user_permissions: { type: 'array', items: { type: 'integer' } },
    },
    required: ['username'],
    additionalProperties: false,
  },
  AdminUserPage: {
    type: 'object',
    properties: {
      count: { type: 'integer' },
      total_pages: { type: 'integer' },
      current_page: { type: 'integer' },
      page_size: { type: 'integer' },
      items_on_page: { type: 'integer' },
      next: { type: 'string', format: 'uri', nullable: true },
      previous: { type: 'string', format: 'uri', nullable: true },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminUser' },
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
      count: { type: 'integer' },
      total_pages: { type: 'integer' },
      current_page: { type: 'integer' },
      page_size: { type: 'integer' },
      items_on_page: { type: 'integer' },
      next: { type: 'string', format: 'uri', nullable: true },
      previous: { type: 'string', format: 'uri', nullable: true },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminUserRequest' },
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
    properties: { password: { type: 'string', writeOnly: true } },
    required: ['password'],
    additionalProperties: false,
  },
  CallNotification: {
    type: 'object',
    properties: {
      resume_id: { type: 'integer', readOnly: true },
      full_name: { type: 'string', readOnly: true, nullable: true },
      job_title: { type: 'string', readOnly: true, nullable: true },
      call_at: { type: 'string', format: 'date-time', readOnly: true },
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
      call_at: { type: 'string', format: 'date-time', nullable: true },
      call_reminder_read: { type: 'boolean', readOnly: true },
    },
    required: ['call_at', 'call_reminder_read'],
  },
  CallReadRequest: {
    type: 'object',
    properties: {
      call_at: { type: 'string', format: 'date-time', nullable: true },
    },
    required: ['call_at'],
    additionalProperties: false,
  },
  CallWrite: {
    type: 'object',
    properties: {
      call_at: { type: 'string', format: 'date-time', nullable: true },
    },
    required: ['call_at'],
  },
  CallWriteRequest: {
    type: 'object',
    properties: {
      call_at: { type: 'string', format: 'date-time', nullable: true },
    },
    required: ['call_at'],
    additionalProperties: false,
  },
  CityNotFound: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  CityNotFoundRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
    additionalProperties: false,
  },
  CityRead: {
    type: 'object',
    properties: {
      id: { type: 'integer', readOnly: true },
      name: { type: 'string', readOnly: true },
      work_ua_id: { type: 'string', readOnly: true },
      work_ua_age_from: { type: 'integer', readOnly: true, nullable: true },
      work_ua_age_to: { type: 'integer', readOnly: true, nullable: true },
      work_ua_enabled: { type: 'boolean', readOnly: true },
      work_ua_remote: {
        type: 'boolean',
        readOnly: true,
        title: 'Удалённая работа Work.ua',
      },
      robota_ua_id: { type: 'string', readOnly: true },
      robota_ua_age_from: { type: 'integer', readOnly: true, nullable: true },
      robota_ua_age_to: { type: 'integer', readOnly: true, nullable: true },
      robota_ua_enabled: { type: 'boolean', readOnly: true },
      robota_ua_remote: {
        type: 'boolean',
        readOnly: true,
        title: 'Удалённая работа Robota.ua',
      },
      work_ua_processed_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
      },
      robota_ua_processed_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
      },
    },
    required: [
      'id',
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
      name: { type: 'string', maxLength: 255 },
      work_ua_id: { type: 'string', maxLength: 255 },
      work_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
      },
      work_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
      },
      work_ua_enabled: { type: 'boolean' },
      work_ua_remote: { type: 'boolean', title: 'Удалённая работа Work.ua' },
      robota_ua_id: { type: 'string', maxLength: 255 },
      robota_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
      },
      robota_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
      },
      robota_ua_enabled: { type: 'boolean' },
      robota_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Robota.ua',
      },
    },
    required: ['name'],
  },
  CityWriteRequest: {
    type: 'object',
    properties: {
      name: { type: 'string', maxLength: 255 },
      work_ua_id: { type: 'string', maxLength: 255 },
      work_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
      },
      work_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
      },
      work_ua_enabled: { type: 'boolean' },
      work_ua_remote: { type: 'boolean', title: 'Удалённая работа Work.ua' },
      robota_ua_id: { type: 'string', maxLength: 255 },
      robota_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
      },
      robota_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
      },
      robota_ua_enabled: { type: 'boolean' },
      robota_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Robota.ua',
      },
    },
    required: ['name'],
    additionalProperties: false,
  },
  ClientCity: {
    type: 'object',
    properties: {
      id: { type: 'integer', description: 'ID города в нашей базе.' },
      name: { type: 'string' },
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
      name: { type: 'string' },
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
      work_ua: { $ref: '#/components/schemas/ClientCityPage' },
      robota_ua: { $ref: '#/components/schemas/ClientCityPage' },
    },
    required: ['robota_ua', 'work_ua'],
  },
  ClientCityGroupsRequest: {
    type: 'object',
    properties: {
      work_ua: { $ref: '#/components/schemas/ClientCityPageRequest' },
      robota_ua: { $ref: '#/components/schemas/ClientCityPageRequest' },
    },
    required: ['robota_ua', 'work_ua'],
    additionalProperties: false,
  },
  ClientCityPage: {
    type: 'object',
    properties: {
      count: { type: 'integer' },
      total_pages: { type: 'integer' },
      current_page: { type: 'integer' },
      page_size: { type: 'integer' },
      items_on_page: { type: 'integer' },
      next: { type: 'string', format: 'uri', nullable: true },
      previous: { type: 'string', format: 'uri', nullable: true },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientCity' },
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
      count: { type: 'integer' },
      total_pages: { type: 'integer' },
      current_page: { type: 'integer' },
      page_size: { type: 'integer' },
      items_on_page: { type: 'integer' },
      next: { type: 'string', format: 'uri', nullable: true },
      previous: { type: 'string', format: 'uri', nullable: true },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientCityRequest' },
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
      comment: { type: 'string', readOnly: true, nullable: true },
      status: {
        readOnly: true,
        nullable: true,
        oneOf: [
          { $ref: '#/components/schemas/StatusEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
      },
      call_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
      },
      call_reminder_read: { type: 'boolean', readOnly: true },
    },
    required: ['call_at', 'call_reminder_read', 'comment', 'status'],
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
      id: { type: 'integer' },
      source: { $ref: '#/components/schemas/Source49cEnum' },
    },
    required: ['id', 'source'],
  },
  ClientResumeDuplicateRequest: {
    type: 'object',
    properties: {
      id: { type: 'integer' },
      source: { $ref: '#/components/schemas/Source49cEnumRequest' },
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
      },
      same_source_phone: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicate' },
      },
      other_source_phone: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicate' },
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
      },
      same_source_phone: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicateRequest' },
      },
      other_source_phone: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeDuplicateRequest' },
      },
    },
    required: ['external_id', 'other_source_phone', 'same_source_phone'],
    additionalProperties: false,
  },
  ClientResumeRead: {
    type: 'object',
    properties: {
      id: { type: 'integer', readOnly: true },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source373Enum' }],
        readOnly: true,
        title: 'Источник',
      },
      external_id: {
        type: 'string',
        readOnly: true,
        title: 'Внешний идентификатор',
      },
      full_name: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'ФИО',
      },
      job_title: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Желаемая должность',
      },
      age: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        title: 'Возраст',
      },
      gender: {
        readOnly: true,
        nullable: true,
        title: 'Пол',
        oneOf: [
          { $ref: '#/components/schemas/GenderEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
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
      },
      residence_city: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Город проживания',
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
      },
      work_experience: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Опыт работы',
      },
      education: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Образование',
      },
      is_trash: { type: 'boolean', readOnly: true, title: 'В корзине' },
      created_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата и время создания',
      },
      filled_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время заполнения',
      },
      claimed_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время взятия в обработку',
      },
      accepted_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время одобрения',
      },
      visible_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        description: 'Дата публикации резюме для сортировки.',
      },
      note: {
        allOf: [{ $ref: '#/components/schemas/ClientPersonalNote' }],
        nullable: true,
        readOnly: true,
        description: 'Личные данные текущего пользователя или null.',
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
      id: { type: 'integer', readOnly: true },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: { type: 'string', title: 'Имя', maxLength: 150 },
      last_name: { type: 'string', title: 'Фамилия', maxLength: 150 },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Последний вход',
      },
      groups: {
        type: 'array',
        items: { type: 'string', title: 'Имя' },
        readOnly: true,
      },
      user_permissions: {
        type: 'array',
        items: { type: 'string' },
        readOnly: true,
      },
      active_subscriptions: {
        type: 'array',
        items: { $ref: '#/components/schemas/ActiveSubscription' },
        readOnly: true,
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
      first_name: { type: 'string', title: 'Имя', maxLength: 150 },
      last_name: { type: 'string', title: 'Фамилия', maxLength: 150 },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Последний вход',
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
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  ImportedResumeConflictRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
    additionalProperties: false,
  },
  ImportedResumeNotFound: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  ImportedResumeNotFoundRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
    additionalProperties: false,
  },
  ImportedResumeSourceError: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  ImportedResumeSourceErrorRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
    additionalProperties: false,
  },
  Login: { type: 'object', properties: {}, required: [] },
  LoginRequest: {
    type: 'object',
    properties: {
      username: { type: 'string', writeOnly: true },
      password: { type: 'string', writeOnly: true },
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminAuditLog' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/AdminAuditLogRequest' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/CallNotification' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/CallNotificationRequest' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
    },
    additionalProperties: false,
  },
  PaginatedCityReadList: {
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/CityRead' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
    },
  },
  PaginatedCityReadListRequest: {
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/CityReadRequest' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeRead' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ClientResumeReadRequest' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeRead' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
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
      count: { type: 'integer', example: 1 },
      next: { type: 'string', nullable: true, format: 'uri', example: null },
      previous: {
        type: 'string',
        nullable: true,
        format: 'uri',
        example: null,
      },
      results: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeReadRequest' },
      },
      total_pages: { type: 'integer', example: 1 },
      current_page: { type: 'integer', example: 1 },
      page_size: { type: 'integer', example: 9 },
      items_on_page: { type: 'integer', example: 1 },
    },
    additionalProperties: false,
  },
  PatchedAdminUserManage: {
    type: 'object',
    properties: {
      id: { type: 'integer', readOnly: true },
      username: {
        type: 'string',
        title: 'Имя пользователя',
        description:
          'Обязательное поле. Не более 150 символов. Только буквы, цифры и символы @/./+/-/_.',
        pattern: '^[\\p{L}\\p{N}_.@+\\-]+$',
        maxLength: 150,
      },
      first_name: { type: 'string', title: 'Имя', maxLength: 150 },
      last_name: { type: 'string', title: 'Фамилия', maxLength: 150 },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      groups: { type: 'array', items: { type: 'integer' } },
      user_permissions: { type: 'array', items: { type: 'integer' } },
      date_joined: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата регистрации',
      },
      last_login: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Последний вход',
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
      first_name: { type: 'string', title: 'Имя', maxLength: 150 },
      last_name: { type: 'string', title: 'Фамилия', maxLength: 150 },
      email: {
        title: 'Адрес электронной почты',
        oneOf: [
          { type: 'string', format: 'email', maxLength: 254 },
          { type: 'string', maxLength: 0 },
        ],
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
      groups: { type: 'array', items: { type: 'integer' } },
      user_permissions: { type: 'array', items: { type: 'integer' } },
    },
    required: [],
    additionalProperties: false,
  },
  PatchedCityWrite: {
    type: 'object',
    properties: {
      name: { type: 'string', maxLength: 255 },
      work_ua_id: { type: 'string', maxLength: 255 },
      work_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
      },
      work_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
      },
      work_ua_enabled: { type: 'boolean' },
      work_ua_remote: { type: 'boolean', title: 'Удалённая работа Work.ua' },
      robota_ua_id: { type: 'string', maxLength: 255 },
      robota_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
      },
      robota_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
      },
      robota_ua_enabled: { type: 'boolean' },
      robota_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Robota.ua',
      },
    },
    required: [],
  },
  PatchedCityWriteRequest: {
    type: 'object',
    properties: {
      name: { type: 'string', maxLength: 255 },
      work_ua_id: { type: 'string', maxLength: 255 },
      work_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
      },
      work_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
      },
      work_ua_enabled: { type: 'boolean' },
      work_ua_remote: { type: 'boolean', title: 'Удалённая работа Work.ua' },
      robota_ua_id: { type: 'string', maxLength: 255 },
      robota_ua_age_from: {
        type: 'integer',
        maximum: 65,
        minimum: 14,
        nullable: true,
      },
      robota_ua_age_to: {
        type: 'integer',
        maximum: 65,
        minimum: 29,
        nullable: true,
      },
      robota_ua_enabled: { type: 'boolean' },
      robota_ua_remote: {
        type: 'boolean',
        title: 'Удалённая работа Robota.ua',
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
          'Передайте null, чтобы сбросить статус.\n\n* `new` - Новый\n* `viewed` - Просмотрен\n* `no_answer` - Недозвон\n* `callback` - Перезвон\n* `call` - Созвон\n* `considering` - Думает\n* `waiting` - Ожидание\n* `interview` - Интервью\n* `no_show` - Неявка\n* `rescheduled` - Перенос\n* `polygraph` - Полиграф\n* `screening` - Проверка\n* `approved` - Одобрен\n* `reserve` - Резерв\n* `offer` - Оффер\n* `hired` - Принят\n* `internship` - Стажировка\n* `working` - Работает\n* `rejected` - Отклонён\n* `declined` - Отказался\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально\n* `dismissed` - Уволен\n* `archived` - Архив',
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
          'Передайте null, чтобы сбросить статус.\n\n* `new` - Новый\n* `viewed` - Просмотрен\n* `no_answer` - Недозвон\n* `callback` - Перезвон\n* `call` - Созвон\n* `considering` - Думает\n* `waiting` - Ожидание\n* `interview` - Интервью\n* `no_show` - Неявка\n* `rescheduled` - Перенос\n* `polygraph` - Полиграф\n* `screening` - Проверка\n* `approved` - Одобрен\n* `reserve` - Резерв\n* `offer` - Оффер\n* `hired` - Принят\n* `internship` - Стажировка\n* `working` - Работает\n* `rejected` - Отклонён\n* `declined` - Отказался\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально\n* `dismissed` - Уволен\n* `archived` - Архив',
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
      },
      external_id: { type: 'string', title: 'Внешний идентификатор' },
      full_name: { type: 'string', nullable: true, title: 'ФИО' },
      job_title: {
        type: 'string',
        nullable: true,
        title: 'Желаемая должность',
      },
      age: {
        type: 'integer',
        maximum: 2147483647,
        minimum: 0,
        nullable: true,
        title: 'Возраст',
      },
      gender: {
        nullable: true,
        oneOf: [
          { $ref: '#/components/schemas/GenderEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
      },
      photo_url: {
        nullable: true,
        title: 'Ссылка на фотографию',
        oneOf: [
          { type: 'string', format: 'uri', maxLength: 200 },
          { type: 'string', maxLength: 0 },
        ],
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
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
      work_locations: {
        type: 'string',
        nullable: true,
        title: 'Желаемые места работы',
      },
      work_experience: { type: 'string', nullable: true, title: 'Опыт работы' },
      education: { type: 'string', nullable: true, title: 'Образование' },
      is_trash: { type: 'boolean', title: 'В корзине' },
      created_at: { type: 'string', format: 'date-time' },
      filled_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время заполнения',
      },
      claimed_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время взятия в обработку',
      },
      accepted_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время одобрения',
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
      },
      external_id: { type: 'string', title: 'Внешний идентификатор' },
      full_name: { type: 'string', nullable: true, title: 'ФИО' },
      job_title: {
        type: 'string',
        nullable: true,
        title: 'Желаемая должность',
      },
      age: {
        type: 'integer',
        maximum: 2147483647,
        minimum: 0,
        nullable: true,
        title: 'Возраст',
      },
      gender: {
        nullable: true,
        oneOf: [
          { $ref: '#/components/schemas/GenderEnumRequest' },
          { $ref: '#/components/schemas/NullEnumRequest' },
        ],
      },
      photo_url: {
        nullable: true,
        title: 'Ссылка на фотографию',
        oneOf: [
          { type: 'string', format: 'uri', maxLength: 200 },
          { type: 'string', maxLength: 0 },
        ],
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
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
      work_locations: {
        type: 'string',
        nullable: true,
        title: 'Желаемые места работы',
      },
      work_experience: { type: 'string', nullable: true, title: 'Опыт работы' },
      education: { type: 'string', nullable: true, title: 'Образование' },
      is_trash: { type: 'boolean', title: 'В корзине' },
      created_at: { type: 'string', format: 'date-time' },
      filled_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время заполнения',
      },
      claimed_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время взятия в обработку',
      },
      accepted_at: {
        type: 'string',
        format: 'date-time',
        nullable: true,
        title: 'Дата и время одобрения',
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
      residence_city: { type: 'string', nullable: true },
      new_count: { type: 'integer' },
    },
    required: ['new_count', 'residence_city'],
  },
  ResumeCityCountRequest: {
    type: 'object',
    properties: {
      residence_city: { type: 'string', nullable: true },
      new_count: { type: 'integer' },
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
      source: { $ref: '#/components/schemas/Source45dEnum' },
      as_of: { type: 'string', format: 'date-time' },
    },
    required: ['as_of', 'source'],
  },
  ResumeCountsAckRequest: {
    type: 'object',
    properties: {
      source: { $ref: '#/components/schemas/Source45dEnumRequest' },
      as_of: { type: 'string', format: 'date-time' },
    },
    required: ['as_of', 'source'],
    additionalProperties: false,
  },
  ResumeCountsCheckpoint: {
    type: 'object',
    properties: {
      source: { $ref: '#/components/schemas/Source45dEnum' },
      seen_through_at: { type: 'string', format: 'date-time' },
    },
    required: ['seen_through_at', 'source'],
  },
  ResumeCountsCheckpointRequest: {
    type: 'object',
    properties: {
      source: { $ref: '#/components/schemas/Source45dEnumRequest' },
      seen_through_at: { type: 'string', format: 'date-time' },
    },
    required: ['seen_through_at', 'source'],
    additionalProperties: false,
  },
  ResumeCreate: {
    type: 'object',
    properties: {
      source: { $ref: '#/components/schemas/Source49cEnum' },
      full_name: { type: 'string', title: 'ФИО' },
      job_title: { type: 'string', title: 'Желаемая должность' },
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
      },
      residence_city: {
        type: 'string',
        nullable: true,
        title: 'Город проживания',
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
      work_locations: {
        type: 'string',
        nullable: true,
        title: 'Желаемые места работы',
      },
      work_experience: { type: 'string', nullable: true, title: 'Опыт работы' },
      education: { type: 'string', nullable: true, title: 'Образование' },
    },
    required: ['full_name', 'job_title', 'phone', 'search_city_id', 'source'],
  },
  ResumeCreateRequest: {
    type: 'object',
    properties: {
      source: { $ref: '#/components/schemas/Source49cEnumRequest' },
      full_name: { type: 'string', title: 'ФИО' },
      job_title: { type: 'string', title: 'Желаемая должность' },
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
      },
      residence_city: {
        type: 'string',
        nullable: true,
        title: 'Город проживания',
      },
      search_city_id: {
        type: 'integer',
        description: 'ID города из GET /api/v1/cities/.',
      },
      work_locations: {
        type: 'string',
        nullable: true,
        title: 'Желаемые места работы',
      },
      work_experience: { type: 'string', nullable: true, title: 'Опыт работы' },
      education: { type: 'string', nullable: true, title: 'Образование' },
    },
    required: ['full_name', 'job_title', 'phone', 'search_city_id', 'source'],
    additionalProperties: false,
  },
  ResumeImport: {
    type: 'object',
    properties: {
      source: { $ref: '#/components/schemas/Source49cEnum' },
      external_id: { type: 'string' },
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
      source: { $ref: '#/components/schemas/Source49cEnumRequest' },
      external_id: { type: 'string' },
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
      as_of: { type: 'string', format: 'date-time' },
      sources: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeSourceCount' },
      },
    },
    required: ['as_of', 'sources'],
  },
  ResumeNewCountsRequest: {
    type: 'object',
    properties: {
      as_of: { type: 'string', format: 'date-time' },
      sources: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeSourceCountRequest' },
      },
    },
    required: ['as_of', 'sources'],
    additionalProperties: false,
  },
  ResumeNotFound: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  ResumeNotFoundRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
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
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  ResumeNoteDetailRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
    additionalProperties: false,
  },
  ResumeNoteValidationErrors: {
    type: 'object',
    properties: { comment: { type: 'array', items: { type: 'string' } } },
    required: ['comment'],
  },
  ResumeNoteValidationErrorsRequest: {
    type: 'object',
    properties: { comment: { type: 'array', items: { type: 'string' } } },
    required: ['comment'],
    additionalProperties: false,
  },
  ResumePageNotFound: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  ResumePageNotFoundRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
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
      },
      created_from: { type: 'string', format: 'date-time', nullable: true },
      created_until: { type: 'string', format: 'date-time' },
      deleted: { type: 'integer', minimum: 0 },
    },
    required: ['created_from', 'created_until', 'deleted', 'source'],
  },
  ResumePurgeResultRequest: {
    type: 'object',
    properties: {
      source: {
        type: 'array',
        items: { $ref: '#/components/schemas/Source49cEnumRequest' },
      },
      created_from: { type: 'string', format: 'date-time', nullable: true },
      created_until: { type: 'string', format: 'date-time' },
      deleted: { type: 'integer', minimum: 0 },
    },
    required: ['created_from', 'created_until', 'deleted', 'source'],
    additionalProperties: false,
  },
  ResumeRead: {
    type: 'object',
    properties: {
      id: { type: 'integer', readOnly: true },
      source: {
        allOf: [{ $ref: '#/components/schemas/Source373Enum' }],
        readOnly: true,
        title: 'Источник',
      },
      external_id: {
        type: 'string',
        readOnly: true,
        title: 'Внешний идентификатор',
      },
      full_name: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'ФИО',
      },
      job_title: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Желаемая должность',
      },
      age: {
        type: 'integer',
        readOnly: true,
        nullable: true,
        title: 'Возраст',
      },
      gender: {
        readOnly: true,
        nullable: true,
        title: 'Пол',
        oneOf: [
          { $ref: '#/components/schemas/GenderEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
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
      },
      residence_city: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Город проживания',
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
      },
      work_experience: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Опыт работы',
      },
      education: {
        type: 'string',
        readOnly: true,
        nullable: true,
        title: 'Образование',
      },
      is_trash: { type: 'boolean', readOnly: true, title: 'В корзине' },
      created_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        title: 'Дата и время создания',
      },
      filled_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время заполнения',
      },
      claimed_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время взятия в обработку',
      },
      accepted_at: {
        type: 'string',
        format: 'date-time',
        readOnly: true,
        nullable: true,
        title: 'Дата и время одобрения',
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
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  ResumeRejectConflictRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
    additionalProperties: false,
  },
  ResumeSourceCount: {
    type: 'object',
    properties: {
      source: { $ref: '#/components/schemas/Source45dEnum' },
      new_count: { type: 'integer' },
      cities: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeCityCount' },
      },
    },
    required: ['cities', 'new_count', 'source'],
  },
  ResumeSourceCountRequest: {
    type: 'object',
    properties: {
      source: { $ref: '#/components/schemas/Source45dEnumRequest' },
      new_count: { type: 'integer' },
      cities: {
        type: 'array',
        items: { $ref: '#/components/schemas/ResumeCityCountRequest' },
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
      source: { $ref: '#/components/schemas/Source45dEnum' },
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
      source: { $ref: '#/components/schemas/Source45dEnumRequest' },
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
      source: { $ref: '#/components/schemas/ResumeStatisticsSourceEnum' },
      start_at: { type: 'string', format: 'date-time' },
      end_at: { type: 'string', format: 'date-time' },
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
        $ref: '#/components/schemas/ResumeStatisticsSourceEnumRequest',
      },
      start_at: { type: 'string', format: 'date-time' },
      end_at: { type: 'string', format: 'date-time' },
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
  ResumeStatisticsSourceEnum: {
    enum: ['all', 'work_ua', 'robota_ua'],
    type: 'string',
    description:
      '* `all` - Оба источника\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
  },
  ResumeStatisticsSourceEnumRequest: {
    enum: ['all', 'work_ua', 'robota_ua'],
    type: 'string',
    description:
      '* `all` - Оба источника\n* `work_ua` - Work.ua\n* `robota_ua` - Robota.ua',
  },
  ResumeStatus: {
    type: 'object',
    properties: {
      status: {
        nullable: true,
        description:
          'Передайте null, чтобы сбросить статус.\n\n* `new` - Новый\n* `viewed` - Просмотрен\n* `no_answer` - Недозвон\n* `callback` - Перезвон\n* `call` - Созвон\n* `considering` - Думает\n* `waiting` - Ожидание\n* `interview` - Интервью\n* `no_show` - Неявка\n* `rescheduled` - Перенос\n* `polygraph` - Полиграф\n* `screening` - Проверка\n* `approved` - Одобрен\n* `reserve` - Резерв\n* `offer` - Оффер\n* `hired` - Принят\n* `internship` - Стажировка\n* `working` - Работает\n* `rejected` - Отклонён\n* `declined` - Отказался\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально\n* `dismissed` - Уволен\n* `archived` - Архив',
        oneOf: [
          { $ref: '#/components/schemas/StatusEnum' },
          { $ref: '#/components/schemas/NullEnum' },
        ],
      },
    },
    required: ['status'],
  },
  ResumeStatusRequest: {
    type: 'object',
    properties: {
      status: {
        nullable: true,
        description:
          'Передайте null, чтобы сбросить статус.\n\n* `new` - Новый\n* `viewed` - Просмотрен\n* `no_answer` - Недозвон\n* `callback` - Перезвон\n* `call` - Созвон\n* `considering` - Думает\n* `waiting` - Ожидание\n* `interview` - Интервью\n* `no_show` - Неявка\n* `rescheduled` - Перенос\n* `polygraph` - Полиграф\n* `screening` - Проверка\n* `approved` - Одобрен\n* `reserve` - Резерв\n* `offer` - Оффер\n* `hired` - Принят\n* `internship` - Стажировка\n* `working` - Работает\n* `rejected` - Отклонён\n* `declined` - Отказался\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально\n* `dismissed` - Уволен\n* `archived` - Архив',
        oneOf: [
          { $ref: '#/components/schemas/StatusEnumRequest' },
          { $ref: '#/components/schemas/NullEnumRequest' },
        ],
      },
    },
    required: ['status'],
    additionalProperties: false,
  },
  ResumeStatusValidationErrors: {
    type: 'object',
    properties: { status: { type: 'array', items: { type: 'string' } } },
    required: ['status'],
  },
  ResumeStatusValidationErrorsRequest: {
    type: 'object',
    properties: { status: { type: 'array', items: { type: 'string' } } },
    required: ['status'],
    additionalProperties: false,
  },
  ResumeTrashConflict: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
  },
  ResumeTrashConflictRequest: {
    type: 'object',
    properties: { detail: { type: 'string' } },
    required: ['detail'],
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
  StatusEnum: {
    enum: [
      'new',
      'viewed',
      'no_answer',
      'callback',
      'call',
      'considering',
      'waiting',
      'interview',
      'no_show',
      'rescheduled',
      'polygraph',
      'screening',
      'approved',
      'reserve',
      'offer',
      'hired',
      'internship',
      'working',
      'rejected',
      'declined',
      'blacklist',
      'wrong_number',
      'not_relevant',
      'dismissed',
      'archived',
    ],
    type: 'string',
    description:
      '* `new` - Новый\n* `viewed` - Просмотрен\n* `no_answer` - Недозвон\n* `callback` - Перезвон\n* `call` - Созвон\n* `considering` - Думает\n* `waiting` - Ожидание\n* `interview` - Интервью\n* `no_show` - Неявка\n* `rescheduled` - Перенос\n* `polygraph` - Полиграф\n* `screening` - Проверка\n* `approved` - Одобрен\n* `reserve` - Резерв\n* `offer` - Оффер\n* `hired` - Принят\n* `internship` - Стажировка\n* `working` - Работает\n* `rejected` - Отклонён\n* `declined` - Отказался\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально\n* `dismissed` - Уволен\n* `archived` - Архив',
  },
  StatusEnumRequest: {
    enum: [
      'new',
      'viewed',
      'no_answer',
      'callback',
      'call',
      'considering',
      'waiting',
      'interview',
      'no_show',
      'rescheduled',
      'polygraph',
      'screening',
      'approved',
      'reserve',
      'offer',
      'hired',
      'internship',
      'working',
      'rejected',
      'declined',
      'blacklist',
      'wrong_number',
      'not_relevant',
      'dismissed',
      'archived',
    ],
    type: 'string',
    description:
      '* `new` - Новый\n* `viewed` - Просмотрен\n* `no_answer` - Недозвон\n* `callback` - Перезвон\n* `call` - Созвон\n* `considering` - Думает\n* `waiting` - Ожидание\n* `interview` - Интервью\n* `no_show` - Неявка\n* `rescheduled` - Перенос\n* `polygraph` - Полиграф\n* `screening` - Проверка\n* `approved` - Одобрен\n* `reserve` - Резерв\n* `offer` - Оффер\n* `hired` - Принят\n* `internship` - Стажировка\n* `working` - Работает\n* `rejected` - Отклонён\n* `declined` - Отказался\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально\n* `dismissed` - Уволен\n* `archived` - Архив',
  },
  TokenPairResponse: {
    type: 'object',
    properties: { access: { type: 'string' }, refresh: { type: 'string' } },
    required: ['access', 'refresh'],
  },
  TokenPairResponseRequest: {
    type: 'object',
    properties: { access: { type: 'string' }, refresh: { type: 'string' } },
    required: ['access', 'refresh'],
    additionalProperties: false,
  },
  TokenRefreshRequest: {
    type: 'object',
    properties: { refresh: { type: 'string' } },
    required: ['refresh'],
  },
  TokenRefreshRequestRequest: {
    type: 'object',
    properties: { refresh: { type: 'string' } },
    required: ['refresh'],
    additionalProperties: false,
  },
  TokenRefreshResponse: {
    type: 'object',
    properties: { access: { type: 'string' } },
    required: ['access'],
  },
  TokenRefreshResponseRequest: {
    type: 'object',
    properties: { access: { type: 'string' } },
    required: ['access'],
    additionalProperties: false,
  },
  TokenVerify: { type: 'object', properties: {}, required: [] },
  TokenVerifyRequest: {
    type: 'object',
    properties: { token: { type: 'string', writeOnly: true } },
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
          ],
          type: 'string',
          minLength: 1,
        },
        object_id: { type: 'integer', minimum: 1 },
        object_type: {
          enum: ['resume', 'resume_collection', 'city', 'user'],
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
      '200': { $ref: '#/components/schemas/PaginatedCityReadList' },
      '401': {
        type: 'object',
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/CityNotFound' },
    },
  },
  admin_resumes_list: {
    method: 'GET',
    path: '/api/v1/admin/resumes/',
    query: {
      type: 'object',
      additionalProperties: false,
      properties: {
        accepted: { type: 'boolean', default: false },
        city_id: {
          type: 'array',
          items: {
            type: 'integer',
            maximum: 9223372036854776000,
            minimum: 1,
            format: 'int64',
          },
        },
        filled: { type: 'boolean', default: false },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': { $ref: '#/components/schemas/ImportedResumeNotFound' },
      '409': { $ref: '#/components/schemas/ImportedResumeConflict' },
      '502': { $ref: '#/components/schemas/ImportedResumeSourceError' },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '403': {
        type: 'object',
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
              'viewed',
              'no_answer',
              'callback',
              'call',
              'considering',
              'waiting',
              'interview',
              'no_show',
              'rescheduled',
              'polygraph',
              'screening',
              'approved',
              'reserve',
              'offer',
              'hired',
              'internship',
              'working',
              'rejected',
              'declined',
              'blacklist',
              'wrong_number',
              'not_relevant',
              'dismissed',
              'archived',
            ],
            type: 'string',
            description:
              '* `new` - Новый\n* `viewed` - Просмотрен\n* `no_answer` - Недозвон\n* `callback` - Перезвон\n* `call` - Созвон\n* `considering` - Думает\n* `waiting` - Ожидание\n* `interview` - Интервью\n* `no_show` - Неявка\n* `rescheduled` - Перенос\n* `polygraph` - Полиграф\n* `screening` - Проверка\n* `approved` - Одобрен\n* `reserve` - Резерв\n* `offer` - Оффер\n* `hired` - Принят\n* `internship` - Стажировка\n* `working` - Работает\n* `rejected` - Отклонён\n* `declined` - Отказался\n* `blacklist` - Чёрный список\n* `wrong_number` - Неправильный номер\n* `not_relevant` - Неактуально\n* `dismissed` - Уволен\n* `archived` - Архив',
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
      '404': {
        type: 'object',
        properties: { detail: { type: 'string' } },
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
      '200': { $ref: '#/components/schemas/ResumeStatus' },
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
      '200': { $ref: '#/components/schemas/ResumeStatus' },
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
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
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
        properties: { detail: { type: 'string' } },
        required: ['detail'],
        additionalProperties: true,
      },
    },
  },
};
