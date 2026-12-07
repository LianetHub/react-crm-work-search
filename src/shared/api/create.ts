import { createApiServices, type Transport } from './services';
import { createMockServices, type MockController } from '../mocks/services';
import type { Services } from './contracts';

export type DataMode = 'mock' | 'api';

export interface Runtime {
  mode: DataMode;
  services: Services;
  mock: MockController | null;
}

export function createServices(
  mode: unknown,
  transport: Transport,
  cityCodes: Readonly<Record<string, string>> = {},
  logout?: () => void,
  demoStorage?: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
): Runtime {
  if (mode === 'mock') {
    const mock = createMockServices(demoStorage, { auditHistory: true });
    return {
      mode,
      services: mock.services,
      mock,
    };
  }

  if (mode === 'api') {
    return {
      mode,
      services: createApiServices(transport, cityCodes, logout),
      mock: null,
    };
  }

  throw new Error('Укажите VITE_DATA_MODE=mock или VITE_DATA_MODE=api');
}
