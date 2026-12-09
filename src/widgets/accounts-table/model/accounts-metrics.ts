import type { AccountSummary } from '@/shared/api/contracts';

export type AccountMetricKey = keyof Pick<
    AccountSummary,
    'users' | 'administrators' | 'activeToday'
>;

export interface AccountMetricConfig {
    label: string;
    note: string;
    key: AccountMetricKey;
}

export const ACCOUNT_METRICS: AccountMetricConfig[] = [
    {
        label: 'Пользователи',
        note: 'Индивидуальные логины и ID',
        key: 'users',
    },
    {
        label: 'Администраторы',
        note: 'Действия каждого фиксируются',
        key: 'administrators',
    },
    {
        label: 'Активны сегодня',
        note: 'Входили в систему сегодня',
        key: 'activeToday',
    },
];

export const ACCOUNTS_TABLE_WIDTHS = [300, 140, 230, 220, 330] as const;

export const ACCOUNTS_TABLE_COLUMNS = [
    'Имя / логин',
    'ID',
    'Роль',
    'Последняя активность',
    'Действие',
] as const;
