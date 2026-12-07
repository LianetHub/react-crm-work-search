import { ok, type Result } from '../api/contracts';
import { AUDIT_EVENT_LABELS, canonicalEvent } from '../api/activity';
import {
  supportAddress,
  telegramDestination,
  type SupportContact,
  type SupportSettings,
  type TelegramSettings,
  type DirectionInput,
  type DeliverySummary,
} from '../api/settings';

const STORAGE_KEY = 'crm-demo-settings-v1';
const failure = (status: number, message: string): Result<never> => ({
  kind: 'error',
  code: 'http',
  status,
  message,
});
const initialSupport = (): SupportSettings => ({
  revision: 0,
  contact: { name: 'Поддержка CRM', address: 'https://t.me/wertuy21775' },
});
const initialTelegram = (): TelegramSettings => ({
  revision: 0,
  bot: null,
  directions: [],
});

/** Local demonstration only: no bot token or external Telegram transport. */
export function createMockSettings(
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | undefined,
  now: () => string,
  audit: (event: string) => void,
) {
  let support = initialSupport();
  let telegram = initialTelegram();
  let nextId = 1;
  const pending = new Map<
    string,
    { event: string; direction: string; revision: number }
  >();
  let eventSequence = 0;
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null');
    if (
      saved &&
      Number.isInteger(saved.support?.revision) &&
      Number.isInteger(saved.telegram?.revision) &&
      Array.isArray(saved.telegram.directions)
    ) {
      const contact = saved.support.contact;
      if (
        contact === null ||
        (typeof contact?.name === 'string' &&
          typeof contact?.address === 'string' &&
          supportAddress(contact.address))
      ) {
        support = {
          revision: saved.support.revision,
          contact: contact
            ? { name: contact.name, address: supportAddress(contact.address)! }
            : null,
        };
      }
      telegram = {
        revision: saved.telegram.revision,
        bot:
          saved.telegram.bot?.username === 'crm_demo_bot'
            ? { username: 'crm_demo_bot' }
            : null,
        directions: saved.telegram.directions.flatMap((item: unknown) => {
          if (!item || typeof item !== 'object') {
            return [];
          }
          const d = item as Record<string, unknown>;
          if (
            typeof d.id !== 'string' ||
            typeof d.name !== 'string' ||
            typeof d.destination !== 'string' ||
            typeof d.enabled !== 'boolean' ||
            !Array.isArray(d.events) ||
            !d.events.every((e) => typeof e === 'string')
          ) {
            return [];
          }
          return [
            {
              id: d.id,
              name: d.name,
              destination: d.destination,
              enabled: d.enabled,
              events: d.events as string[],
              delivery: 'unknown' as const,
            },
          ];
        }),
      };
      nextId =
        Math.max(
          0,
          ...telegram.directions
            .map((d) => Number(d.id))
            .filter(Number.isFinite),
        ) + 1;
    }
  } catch {
    /* Corrupt demo storage starts with the documented defaults. */
  }
  const persist = () => {
    try {
      storage?.setItem(STORAGE_KEY, JSON.stringify({ support, telegram }));
    } catch {
      /* In-memory demo remains usable if browser storage is disabled. */
    }
  };
  const checkRevision = (actual: number, expected: number) =>
    actual === expected
      ? undefined
      : failure(
          409,
          'Настройки изменены другим администратором. Загрузите актуальную версию.',
        );
  const checkDestination = (
    destination: string,
  ): Result<{ verified: boolean; demonstration: boolean }> => {
    if (!telegram.bot) {
      return failure(400, 'Сначала подключите бота.');
    }
    if (!telegramDestination(destination)) {
      return failure(400, 'Укажите @имя канала или числовой Chat ID.');
    }
    if (destination.toLowerCase() === '@demo_denied') {
      return failure(403, 'Демонстрация: у бота нет прав на отправку.');
    }
    return ok({ verified: true, demonstration: true });
  };
  const cancel = (id?: string) => {
    for (const [key, job] of pending) {
      if (!id || job.direction === id) {
        pending.delete(key);
      }
    }
  };
  const changed = (event: string) => {
    telegram.revision++;
    persist();
    audit(event);
    return ok(structuredClone(telegram));
  };
  return {
    support: () => ok(structuredClone(support)),
    telegram: () => ok(structuredClone(telegram)),
    saveSupport(
      contact: SupportContact | null,
      revision: number,
    ): Result<SupportSettings> {
      const conflict = checkRevision(support.revision, revision);
      if (conflict) {
        return conflict;
      }
      const address = contact ? supportAddress(contact.address) : undefined;
      if (contact && (!contact.name.trim() || !address)) {
        return failure(400, 'Укажите название и корректный адрес поддержки.');
      }
      support = {
        revision: support.revision + 1,
        contact: contact
          ? { name: contact.name.trim(), address: address! }
          : null,
      };
      persist();
      audit('settings.support');
      return ok(structuredClone(support));
    },
    connectBot(token: string, revision: number): Result<TelegramSettings> {
      const conflict = checkRevision(telegram.revision, revision);
      if (conflict) {
        return conflict;
      }
      if (token !== 'demo-token') {
        return failure(400, 'В деморежиме используйте только demo-token.');
      }
      cancel();
      telegram.bot = { username: 'crm_demo_bot' };
      telegram.directions.forEach((d) => {
        d.delivery = 'unknown';
      });
      return changed('settings.bot');
    },
    disconnectBot(revision: number): Result<TelegramSettings> {
      const conflict = checkRevision(telegram.revision, revision);
      if (conflict) {
        return conflict;
      }
      cancel();
      telegram.bot = null;
      telegram.directions.forEach((d) => {
        d.delivery = 'unknown';
      });
      return changed('settings.bot');
    },
    saveDirection(
      input: DirectionInput,
      revision: number,
    ): Result<TelegramSettings> {
      const conflict = checkRevision(telegram.revision, revision);
      if (conflict) {
        return conflict;
      }
      const existing = telegram.directions.find((d) => d.id === input.id);
      if (input.id && !existing) {
        return failure(404, 'Направление удалено.');
      }
      const destination =
        telegramDestination(input.destination) ?? input.destination.trim();
      if (!input.name.trim() || !destination) {
        return failure(400, 'Укажите название и назначение.');
      }
      if (
        telegram.directions.some(
          (d) =>
            d.id !== input.id &&
            d.destination.toLowerCase() === destination.toLowerCase(),
        )
      ) {
        return failure(400, 'Это направление уже добавлено.');
      }
      const events = [...new Set(input.events)];
      if (events.some((event) => !Object.hasOwn(AUDIT_EVENT_LABELS, event))) {
        return failure(400, 'Неизвестный тип события.');
      }
      if (input.enabled) {
        if (!events.length) {
          return failure(400, 'Выберите хотя бы одно событие.');
        }
        const checked = checkDestination(destination);
        if (checked.kind !== 'ok') {
          return checked;
        }
      }
      const id = existing?.id ?? String(nextId++);
      const cancelPending =
        !input.enabled || existing?.destination !== destination;
      if (cancelPending) {
        cancel(id);
      }
      const direction = {
        id,
        name: input.name.trim(),
        destination,
        enabled: input.enabled,
        events,
        delivery: cancelPending
          ? ('unknown' as const)
          : (existing?.delivery ?? ('unknown' as const)),
        checkedAt: input.enabled ? now() : undefined,
      };
      telegram.directions = [
        ...telegram.directions.filter((d) => d.id !== id),
        direction,
      ];
      return changed('settings.direction');
    },
    removeDirection(id: string, revision: number): Result<TelegramSettings> {
      const conflict = checkRevision(telegram.revision, revision);
      if (conflict) {
        return conflict;
      }
      if (!telegram.directions.some((d) => d.id === id)) {
        return failure(404, 'Направление удалено.');
      }
      cancel(id);
      telegram.directions = telegram.directions.filter((d) => d.id !== id);
      return changed('settings.direction');
    },
    checkDirection: checkDestination,
    testDirection(
      id: string,
    ): Result<{ demonstration: boolean; checkedAt: string }> {
      const direction = telegram.directions.find((d) => d.id === id);
      if (!direction) {
        return failure(404, 'Сохраните направление перед тестом.');
      }
      const checked = checkDestination(direction.destination);
      if (checked.kind !== 'ok') {
        return checked;
      }
      if (direction.destination === '@demo_error') {
        return failure(503, 'Демонстрация ошибки тестовой доставки.');
      }
      direction.lastTestAt = now();
      persist();
      return ok({ demonstration: true, checkedAt: direction.lastTestAt });
    },
    observe(event: string) {
      if (!telegram.bot) {
        return;
      }
      const code = canonicalEvent(event);
      for (const d of telegram.directions) {
        if (d.enabled && d.events.includes(code)) {
          pending.set(String(++eventSequence), {
            event: code,
            direction: d.id,
            revision: telegram.revision,
          });
          d.delivery = 'pending';
        }
      }
    },
    delivery(): Result<DeliverySummary> {
      // Deterministic local delivery cycle; no historical events or private bodies enter it.
      const enabled = telegram.directions.filter((d) => d.enabled);
      const failed = enabled.filter((d) => d.delivery === 'error').length;
      const state = !telegram.bot
        ? 'not-configured'
        : !enabled.length
          ? 'disabled'
          : pending.size
            ? 'pending'
            : failed
              ? failed === enabled.length
                ? 'error'
                : 'partial-error'
              : enabled.every((d) => d.delivery === 'delivered')
                ? 'delivered'
                : 'unknown';
      const result = ok({
        state,
        enabled: enabled.length,
        failed,
        checkedAt: now(),
      } satisfies DeliverySummary);
      for (const job of pending.values()) {
        const direction = telegram.directions.find(
          (d) => d.id === job.direction && d.enabled,
        );
        if (telegram.bot && direction) {
          direction.delivery =
            direction.destination === '@demo_error' ? 'error' : 'delivered';
          direction.checkedAt = now();
        }
      }
      pending.clear();
      persist();
      return result;
    },
    reset() {
      cancel();
      support = initialSupport();
      telegram = initialTelegram();
      nextId = 1;
      persist();
    },
  };
}
