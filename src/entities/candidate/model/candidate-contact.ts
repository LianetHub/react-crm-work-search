import { normalizedPhone } from '@/shared/lib';

export type Messenger = 'telegram' | 'whatsapp' | 'viber';

export function messengerTarget(
    phone: string | null,
    service: Messenger,
): { url: string } | { error: string } {
    if (!phone?.trim()) {
        return { error: 'Телефон не указан.' };
    }

    const normalized = normalizedPhone(phone);
    if (!normalized) {
        return {
            error: 'Нужен телефон в международном формате с кодом страны.',
        };
    }

    if (service === 'telegram') {
        return { url: `https://t.me/${normalized}` };
    }

    if (service === 'whatsapp') {
        return { url: `https://wa.me/${normalized.slice(1)}` };
    }

    // Personal phone chat links are not confirmed across desktop and mobile Viber.
    return { error: 'Не удалось сформировать ссылку на чат Viber.' };
}

export function originalResumeUrl(value?: string | null): string | undefined {
    if (!value) {
        return undefined;
    }

    try {
        const url = new URL(value);
        const isHttp = url.protocol === 'https:' || url.protocol === 'http:';
        const hasCredentials = Boolean(url.username || url.password);

        if (!isHttp || hasCredentials) {
            return undefined;
        }

        return url.href;
    } catch {
        return undefined;
    }
}
