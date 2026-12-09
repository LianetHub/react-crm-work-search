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
    logout: () => void = () => {},
): Services {
    const wire = createWireClient(request);

    return {
        ...createAuthServices(wire, logout),
        ...createClientResumesServices(wire),
        ...createAdminResumesServices(wire),
        ...createCitiesServices(wire),
        ...createReportsServices(wire),
        settings: {
            support: missing(
                'A21',
                'Контакт поддержки ещё не доступен через API.',
            ),
            saveSupport: missing(
                'A21',
                'Сохранение настроек ещё не поддержано API.',
            ),
            telegram: missing(
                'A21',
                'Настройки Telegram ещё не поддержаны API.',
            ),
            connectBot: missing(
                'A21',
                'Не удалось подключить бота: API пока нет.',
            ),
            disconnectBot: missing(
                'A21',
                'Не удалось отключить бота: API пока нет.',
            ),
            saveDirection: missing(
                'A21',
                'Не удалось сохранить направление: API пока нет.',
            ),
            removeDirection: missing(
                'A21',
                'Не удалось удалить направление: API пока нет.',
            ),
            checkDirection: missing(
                'A21',
                'Не удалось проверить адрес и права бота: API пока нет.',
            ),
            testDirection: missing(
                'A21',
                'Не удалось отправить тест: API пока нет.',
            ),
            delivery: missing(
                'A21',
                'Не удалось проверить доставку: API пока нет.',
            ),
        },
        accounts: {
            summary: missing('A02', 'Не удалось загрузить сводку аккаунтов.'),
            list: missing(
                'A02',
                'Список аккаунтов пока недоступен. Попробуйте позже.',
            ),
            create: missing(
                'A02',
                'Создание аккаунтов пока недоступно. Попробуйте позже.',
            ),
        },
    };
}
