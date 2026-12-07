import type {
  Account,
  Candidate,
  City,
  Notification,
  Status,
  Subscription,
} from '../api/contracts';

/** Synthetic identities and contacts; the demo photo is a local design asset. No external requests. */
export const DEMO_NAMES = [
  'Анна Коваленко',
  'Богдан Мельник',
  'Виктория Гончаренко',
  'Алексей Бондарь',
  'Мария Шевченко',
  'Дмитрий Савченко',
  'Елена Мороз',
  'Андрей Ткаченко',
  'Ирина Кравченко',
  'Максим Романенко',
  'Наталья Левченко',
  'Сергей Поляков',
  'Ольга Петренко',
  'Роман Литвин',
  'Юлия Захаренко',
  'Денис Климов',
  'Алина Власенко',
  'Павел Сидоренко',
  'Валерия Белова',
  'Никита Марченко',
  'София Черненко',
  'Артём Кузьменко',
  'Дарья Павленко',
  'Иван Соколов',
];
const DEMO_JOBS = [
  'Менеджер по продажам',
  'Специалист поддержки',
  'Оператор call-центра',
  'Рекрутер',
  'Администратор офиса',
  'Менеджер интернет-магазина',
];
export const DEMO_CANDIDATE_COUNT = 240;
const EXTRA_NAMES = [
  [
    'Екатерина',
    'Татьяна',
    'Анастасия',
    'Кристина',
    'Вера',
    'Надежда',
    'Любовь',
    'Людмила',
    'Евгения',
    'Светлана',
    'Алёна',
    'Ксения',
  ],
  [
    'Михаил',
    'Александр',
    'Владимир',
    'Олег',
    'Константин',
    'Евгений',
    'Григорий',
    'Виталий',
    'Вадим',
    'Вячеслав',
    'Игорь',
    'Глеб',
  ],
];
const EXTRA_SURNAMES = [
  [
    'Коваль',
    'Руденко',
    'Семенова',
    'Дорошенко',
    'Горбенко',
    'Федорова',
    'Остапенко',
    'Рябова',
    'Кириленко',
  ],
  [
    'Коваль',
    'Руденко',
    'Семенов',
    'Дорошенко',
    'Горбенко',
    'Федоров',
    'Остапенко',
    'Рябов',
    'Кириленко',
  ],
];
function candidateName(index: number) {
  if (index < DEMO_NAMES.length) {
    return DEMO_NAMES[index];
  }
  const offset = index - DEMO_NAMES.length,
    gender = offset % 2;
  return `${EXTRA_NAMES[gender][Math.floor(offset / 2) % 12]} ${EXTRA_SURNAMES[gender][Math.floor(offset / 24)]}`;
}
const DEMO_EXPERIENCE = [
  '2 года в поддержке клиентов: входящие обращения, работа с CRM и базой знаний.',
  '4 года в продажах: консультации, сопровождение заказов и работа с постоянными клиентами.',
  'Без опыта. Прошла обучение работе с CRM, готова к стажировке и сменному графику.',
  '3 года в контакт-центре: входящие звонки, обработка заявок и обучение новых сотрудников.',
  '5 лет в административной работе: документы, расписания и координация команды.',
  '1 год в интернет-магазине: переписка с покупателями, оформление доставок и возвратов.',
];
export const FIXED_NOW = '2026-12-04T09:00:00.000Z';
export const STATUSES: readonly Status[] = [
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
  'dismissed',
  'archived',
];
export const CITY_OPTIONS = [
  { code: 'dnipro', label: 'Днепр', residenceCity: 'Дніпро' },
  { code: 'kyiv', label: 'Киев', residenceCity: 'Київ' },
];
export function seed() {
  const candidates: Candidate[] = Array.from(
    { length: DEMO_CANDIDATE_COUNT },
    (_, i) => ({
      // Keep existing records and reserve low IDs for moderation/import scenarios.
      id: i < 48 ? i + 1 : 10000 + i - 47,
      source: i % 2 ? 'robotaua' : 'work',
      externalId: `demo-${i + 1}`,
      fullName: candidateName(i),
      jobTitle:
        i === 23
          ? null
          : i >= 24
            ? DEMO_JOBS[i % DEMO_JOBS.length]
            : i % 2
              ? 'Менеджер по работе с клиентами'
              : 'Оператор контакт-центра',
      age: i === 23 ? null : 21 + (i % 30),
      photoUrl: i === 0 ? '/design/candidates/anna.png' : null,
      phone: i === 23 ? null : '+380000000000',
      city: i === 23 ? null : i % 3 ? 'Дніпро' : 'Київ',
      workLocations: 'Удалённо',
      experience: i === 23 ? null : DEMO_EXPERIENCE[i % DEMO_EXPERIENCE.length],
      education:
        i === 23
          ? null
          : i % 3 === 0
            ? 'Высшее, экономика и управление'
            : i % 3 === 1
              ? 'Среднее специальное, делопроизводство'
              : 'Высшее, филология',
      createdAt: new Date(
        Date.parse('2026-12-04T08:00:00.000Z') - Math.floor(i / 8) * 86400000,
      ).toISOString(),
      filledAt: FIXED_NOW,
      bumpedAt: null,
      claimedAt: null,
      acceptedAt: FIXED_NOW,
      visibleAt: FIXED_NOW,
      isTrash: false,
      originalUrl: null,
    }),
  );
  const queue: Candidate[] = [101, 102].map((id, i) => ({
    ...candidates[i],
    id,
    externalId: `demo-queue-${id}`,
    acceptedAt: null,
    phone: null,
  }));
  const accounts: Account[] = [
    {
      id: 'demo-client',
      username: 'client',
      displayName: 'Демо клиент',
      role: 'client',
      createdAt: FIXED_NOW,
      lastActiveAt: FIXED_NOW,
    },
    {
      id: 'demo-admin',
      username: 'admin',
      displayName: 'Демо администратор',
      role: 'admin',
      createdAt: FIXED_NOW,
      lastActiveAt: FIXED_NOW,
    },
    {
      id: 'demo-admin-2',
      username: 'admin2',
      displayName: 'Второй демо администратор',
      role: 'admin',
      createdAt: FIXED_NOW,
      lastActiveAt: FIXED_NOW,
    },
  ];
  const cities: City[] = [
    {
      id: 1,
      name: 'Днепр',
      sources: {
        work: {
          externalId: 'demo-work-dnipro',
          ageFrom: 18,
          ageTo: 35,
          enabled: true,
          processedAt: FIXED_NOW,
        },
        robotaua: {
          externalId: 'demo-robota-dnipro',
          ageFrom: 21,
          ageTo: 45,
          enabled: true,
          processedAt: FIXED_NOW,
        },
      },
    },
    {
      id: 2,
      name: 'Киев',
      sources: {
        work: {
          externalId: 'demo-work-kyiv',
          ageFrom: 18,
          ageTo: 45,
          enabled: true,
          processedAt: FIXED_NOW,
        },
        robotaua: {
          externalId: 'demo-robota-kyiv',
          ageFrom: 18,
          ageTo: 45,
          enabled: false,
          processedAt: null,
        },
      },
    },
    {
      id: 3,
      name: 'Львов',
      sources: {
        work: {
          externalId: 'demo-work-lviv',
          ageFrom: 18,
          ageTo: 45,
          enabled: true,
          processedAt: FIXED_NOW,
        },
        robotaua: {
          externalId: 'demo-robota-lviv',
          ageFrom: 18,
          ageTo: 45,
          enabled: true,
          processedAt: FIXED_NOW,
        },
      },
    },
    {
      id: 4,
      name: 'Одесса',
      sources: {
        work: {
          externalId: 'demo-work-odesa',
          ageFrom: 18,
          ageTo: 45,
          enabled: false,
          processedAt: null,
        },
        robotaua: {
          externalId: 'demo-robota-odesa',
          ageFrom: 18,
          ageTo: 45,
          enabled: false,
          processedAt: null,
        },
      },
    },
  ];
  const subscriptions: Subscription[] = [
    {
      source: 'work',
      state: 'active',
      endsAt: '2027-01-04T21:59:59.999Z',
      hasHistory: true,
    },
    {
      source: 'robotaua',
      state: 'expired',
      endsAt: '2026-12-03T21:59:59.999Z',
      hasHistory: true,
    },
  ];
  const notifications: Notification[] = [
    {
      id: 'demo-notification-1',
      kind: 'candidates',
      title: 'Киев, +1 новый кандидат',
      body: 'Демонстрационное поступление',
      createdAt: FIXED_NOW,
      read: false,
      source: 'work',
      city: 'kyiv',
    },
    {
      id: 'demo-notification-2',
      kind: 'subscription',
      title: 'Подписка Work.ua активна',
      body: 'Демонстрационное событие подписки',
      createdAt: '2026-12-04T08:30:00.000Z',
      read: false,
      source: 'work',
    },
    {
      id: 'demo-notification-3',
      kind: 'candidates',
      title: 'Днепр, +2 новых кандидата',
      body: 'Историческое поступление',
      createdAt: '2026-12-02T08:00:00.000Z',
      read: true,
      source: 'robotaua',
      city: 'dnipro',
    },
  ];
  return { candidates, queue, accounts, cities, subscriptions, notifications };
}
