export type Messenger = 'telegram' | 'whatsapp' | 'viber';

export function messengerTarget(
  phone: string | null,
  service: Messenger,
): { url: string } | { error: string } {
  const normalized = phone?.replace(/[\s()-]/g, '');

  if (!normalized) {
    return { error: 'Телефон не указан.' };
  }

  if (!/^\+[1-9]\d{6,14}$/.test(normalized)) {
    return { error: 'Нужен телефон в международном формате с кодом страны.' };
  }

  if (service === 'telegram') {
    return { url: `https://t.me/${normalized}` };
  }

  if (service === 'whatsapp') {
    return { url: `https://wa.me/${normalized.slice(1)}` };
  }

  return { url: `viber://chat?number=${encodeURIComponent(normalized)}` };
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
