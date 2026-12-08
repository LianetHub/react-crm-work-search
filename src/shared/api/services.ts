import { createWireClient, type Transport } from './wire';
import type { Services } from './contracts';
import { missing } from './mappers';
export type { Transport } from './wire';
import { createAuthServices } from './adapters/auth';
import { createClientResumesServices } from './adapters/client-resumes';
import { createAdminResumesServices } from './adapters/admin-resumes';
import { createCitiesServices } from './adapters/cities';
import { createReportsServices } from './adapters/reports';

export function createApiServices(
  request: Transport,
  cityCodes: Readonly<Record<string, string>> = {},
  logout: () => void = () => {},
): Services {
  const wire = createWireClient(request);
  return {
    ...createAuthServices(wire, logout),
    ...createClientResumesServices(wire, cityCodes),
    ...createAdminResumesServices(wire),
    ...createCitiesServices(wire),
    ...createReportsServices(wire),
    settings: {
      support: missing('A21', 'Контакт поддержки ещё не доступен через API.'),
      saveSupport: missing('A21', 'Сохранение настроек ещё не поддержано API.'),
      telegram: missing('A21', 'Настройки Telegram ещё не поддержаны API.'),
      connectBot: missing('A21', 'Подключение бота ещё не поддержано API.'),
      disconnectBot: missing('A21', 'Отключение бота ещё не поддержано API.'),
      saveDirection: missing(
        'A21',
        'Сохранение направления ещё не поддержано API.',
      ),
      removeDirection: missing(
        'A21',
        'Удаление направления ещё не поддержано API.',
      ),
      checkDirection: missing(
        'A21',
        'Проверка прав бота ещё не поддержана API.',
      ),
      testDirection: missing('A21', 'Тестовая отправка ещё не поддержана API.'),
      delivery: missing('A21', 'Сводка Telegram ещё не поддержана API.'),
    },
    accounts: {
      summary: missing('A02', 'Сводка аккаунтов не описана.'),
      list: missing('A02', 'Endpoint аккаунтов отсутствует.'),
      create: missing('A02', 'Создание аккаунта не описано.'),
    },
  };
}
