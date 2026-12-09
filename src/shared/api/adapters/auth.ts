import type { WireClient } from '../wire';
import { ok, type Services, type Profile, type Result } from '../contracts';
import { mapActiveSubscriptions, mapCurrentUserProfile } from '../auth-wire';
import type { CurrentUser } from '../generated/dto';
import {
    clearRefreshToken,
    readRefreshToken,
    refreshAccess,
    setAccessToken,
    writeRefreshToken,
    getSessionGeneration,
} from '../client';
import { map } from '../mappers';

export function createAuthServices(
    wire: WireClient,
    logout: () => void,
): Pick<Services, 'auth' | 'subscriptions'> {
    async function loadCurrentUser(): Promise<Result<CurrentUser>> {
        return wire('users_me_retrieve', {});
    }

    async function loadProfile(): Promise<Result<Profile>> {
        const result = await loadCurrentUser();
        if (result.kind !== 'ok') {
            return result;
        }

        return map(result, mapCurrentUserProfile);
    }

    return {
        auth: {
            login: async (username, password) => {
                setAccessToken(null);
                clearRefreshToken();
                const generation = getSessionGeneration();
                const tokens = await wire('token_create', {
                    body: { username, password },
                });
                if (generation !== getSessionGeneration()) {
                    return {
                        kind: 'error',
                        code: 'http',
                        status: 409,
                        message: 'Сессия изменена',
                    };
                }
                if (tokens.kind !== 'ok') {
                    return tokens;
                }

                setAccessToken(tokens.data.access);
                writeRefreshToken(tokens.data.refresh);
                const profileGeneration = getSessionGeneration();
                const profile = await loadProfile();
                if (profileGeneration !== getSessionGeneration()) {
                    return {
                        kind: 'error',
                        code: 'http',
                        status: 409,
                        message: 'Сессия изменена',
                    };
                }
                if (profile.kind !== 'ok') {
                    setAccessToken(null);
                    clearRefreshToken();
                }

                return profile;
            },
            restore: async () => {
                const generation = getSessionGeneration();
                if (!readRefreshToken()) {
                    return ok(null);
                }

                const refreshed = await refreshAccess();
                if (generation !== getSessionGeneration()) {
                    return {
                        kind: 'error',
                        code: 'http',
                        status: 409,
                        message: 'Сессия изменена',
                    };
                }
                if (!refreshed) {
                    setAccessToken(null);
                    clearRefreshToken();

                    return ok(null);
                }

                const profile = await loadProfile();
                if (generation !== getSessionGeneration()) {
                    return {
                        kind: 'error',
                        code: 'http',
                        status: 409,
                        message: 'Сессия изменена',
                    };
                }
                if (profile.kind === 'ok') {
                    return profile;
                }

                setAccessToken(null);
                clearRefreshToken();

                if (profile.kind === 'error' && profile.status === 401) {
                    return ok(null);
                }

                return profile;
            },
            profile: () => loadProfile(),
            logout: async () => {
                logout();

                return ok(undefined);
            },
        },
        subscriptions: {
            list: async () => {
                const result = await loadCurrentUser();
                if (result.kind !== 'ok') {
                    return result;
                }

                return map(result, (user) =>
                    mapActiveSubscriptions(user.active_subscriptions),
                );
            },
        },
    };
}
