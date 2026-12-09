import {
    apiFetch,
    clearRefreshToken,
    setAccessToken,
} from '@/shared/api/client';
import { createApiServices } from '@/shared/api/services';

export const runtime = {
    services: createApiServices(apiFetch, () => {
        setAccessToken(null);
        clearRefreshToken();
    }),
};
