import type { Task } from './contracts';

/** Fixed support link for «Помощь» / contact actions — not editable in UI. */
export const SUPPORT_TELEGRAM_URL = 'https://t.me/wertuy21775';

export interface SupportContact {
    name: string;
    address: string;
}
export interface SupportSettings {
    revision: number;
    contact: SupportContact | null;
}
export type DeliveryState =
    | 'not-configured'
    | 'disabled'
    | 'pending'
    | 'delivered'
    | 'partial-error'
    | 'error'
    | 'unknown';
export interface TelegramDirection {
    id: string;
    name: string;
    destination: string;
    enabled: boolean;
    events: string[];
    delivery: 'pending' | 'delivered' | 'error' | 'unknown';
    checkedAt?: string;
    lastTestAt?: string;
}
export type DirectionInput = Pick<
    TelegramDirection,
    'name' | 'destination' | 'enabled' | 'events'
> & { id?: string };
export interface TelegramSettings {
    revision: number;
    bot: { username: string } | null;
    directions: TelegramDirection[];
}
export interface DeliverySummary {
    state: DeliveryState;
    enabled: number;
    failed: number;
    checkedAt: string;
}
export interface SettingsService {
    support(): Task<SupportSettings>;
    saveSupport(
        contact: SupportContact | null,
        revision: number,
    ): Task<SupportSettings>;
    telegram(): Task<TelegramSettings>;
    connectBot(token: string, revision: number): Task<TelegramSettings>;
    disconnectBot(revision: number): Task<TelegramSettings>;
    saveDirection(
        input: DirectionInput,
        revision: number,
    ): Task<TelegramSettings>;
    removeDirection(id: string, revision: number): Task<TelegramSettings>;
    checkDirection(destination: string): Task<{ verified: boolean }>;
    testDirection(id: string): Task<{ checkedAt: string }>;
    delivery(): Task<DeliverySummary>;
}

export const DELIVERY_LABELS: Record<DeliveryState, string> = {
    'not-configured': 'Бот не подключён',
    disabled: 'Отправка отключена',
    pending: 'Ожидает отправки',
    delivered: 'Доставка подтверждена',
    'partial-error': 'Частичная ошибка доставки',
    error: 'Ошибка доставки',
    unknown: 'Статус доставки неизвестен',
};

export function supportAddress(value: string): string | undefined {
    const text = value.trim();
    if (/^@[a-zA-Z0-9_]{5,32}$/.test(text)) {
        return `https://t.me/${text.slice(1)}`;
    }
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) && !text.includes(':')) {
        return `mailto:${text}`;
    }
    if (/^mailto:[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(text)) {
        return text;
    }
    try {
        const url = new URL(text);
        if (url.protocol === 'https:' && !url.username && !url.password) {
            return url.href;
        }
    } catch {
        /* Invalid addresses are reported beside the field. */
    }

    return undefined;
}

export function telegramDestination(value: string): string | undefined {
    const text = value.trim();
    if (/^@[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(text)) {
        return text.toLowerCase();
    }
    if (/^-[1-9]\d{4,19}$/.test(text)) {
        return text;
    }

    return undefined;
}
