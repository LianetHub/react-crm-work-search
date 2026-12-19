import { createWireClient, type Transport } from './wire';
import type { Services } from './contracts';

export type { Transport } from './wire';
import { createAuthServices } from './adapters/auth';
import { createClientResumesServices } from './adapters/client-resumes';
import { createAdminResumesServices } from './adapters/admin-resumes';
import { createCitiesServices } from './adapters/cities';
import { createAccountsServices } from './adapters/accounts';
import { createReportsServices } from './adapters/reports';
import { createParserService } from './adapters/parsers';

export function createApiServices(
    request: Transport,
    logout: () => void = () => {},
): Services {
    const wire = createWireClient(request);

    return {
        parsers: createParserService(wire),
        ...createAuthServices(wire, logout),
        ...createClientResumesServices(wire),
        ...createAdminResumesServices(wire),
        ...createCitiesServices(wire),
        ...createReportsServices(wire),
        ...createAccountsServices(wire),
    };
}
