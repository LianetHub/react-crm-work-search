import {
    useCallback,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { Profile, Result } from '@/shared/api/contracts';
import { setSessionLostHandler } from '@/shared/api/client';
import { ServiceSessionContext as Context } from './hooks/use-service-session';
import { runtime } from './runtime';
import { useToasts } from '@/shared/ui/toasts';

export type Session = {
    profile: Profile | null;
    pending: boolean;
    issue: string | null;
    reason: 'expired' | null;
    login: (username: string, password: string) => Promise<Result<Profile>>;
    logout: () => Promise<void>;
    expire: () => void;
    refresh: () => Promise<void>;
};
const stale: Result<never> = {
    kind: 'error',
    code: 'http',
    status: 409,
    message: 'Сессия изменена',
};
export function ServiceSessionProvider({ children }: { children: ReactNode }) {
    const { reset: resetToasts } = useToasts();
    const [profile, setProfile] = useState<Profile | null>(null);
    const [pending, setPending] = useState(true);
    const [issue, setIssue] = useState<string | null>(null);
    const [reason, setReason] = useState<'expired' | null>(null);
    const revision = useRef(0);
    const loginTask = useRef<Promise<Result<Profile>> | null>(null);
    const restoreTask = useRef<Promise<Result<Profile | null>> | null>(null);
    const logoutTask = useRef<Promise<void> | null>(null);
    const queries = useQueryClient();
    const clear = useCallback(
        (expired: boolean) => {
            revision.current++;
            loginTask.current = null;
            queries.clear();
            resetToasts();
            setProfile(null);
            setReason(expired ? 'expired' : null);
            setIssue(null);
            setPending(false);
        },
        [queries, resetToasts],
    );
    const finishLogout = useCallback(() => {
        if (logoutTask.current) {
            return logoutTask.current;
        }
        const task = (async () => {
            try {
                await runtime.services.auth.logout();
            } catch {
                /* Local session is already cleared; a failed request cannot restore it. */
            }
        })().finally(() => {
            if (logoutTask.current === task) {
                logoutTask.current = null;
            }
        });
        logoutTask.current = task;

        return task;
    }, []);
    const expire = useCallback(() => {
        clear(true);
        void finishLogout();
    }, [clear, finishLogout]);
    useEffect(() => {
        setSessionLostHandler(expire);

        return () => setSessionLostHandler(null);
    }, [expire]);
    useEffect(() => {
        let active = true;
        const generation = revision.current;
        // StrictMode replays this effect; both subscribers share the same request.
        const task = restoreTask.current ?? runtime.services.auth.restore();
        restoreTask.current = task;

        async function restore() {
            const result = await task;
            if (restoreTask.current === task) {
                restoreTask.current = null;
            }
            if (!active || generation !== revision.current) {
                return;
            }
            if (result.kind === 'ok') {
                setProfile(result.data);
            } else if (result.kind === 'error' && result.status === 401) {
                clear(true);
            } else {
                setIssue(
                    result.kind === 'unavailable'
                        ? result.reason
                        : result.message,
                );
            }
            setPending(false);
        }

        void restore();

        return () => {
            active = false;
        };
    }, [clear]);

    function login(
        username: string,
        password: string,
    ): Promise<Result<Profile>> {
        if (loginTask.current) {
            return loginTask.current;
        }
        const generation = ++revision.current;
        setIssue(null);
        const task = (async (): Promise<Result<Profile>> => {
            // A late logout must never clear the next account's session.
            if (logoutTask.current) {
                await logoutTask.current;
            }
            if (generation !== revision.current) {
                return stale;
            }
            let result: Result<Profile>;
            try {
                result = await runtime.services.auth.login(username, password);
            } catch {
                result = {
                    kind: 'error',
                    code: 'network',
                    message: 'Сервис временно недоступен',
                };
            }
            if (generation !== revision.current) {
                return stale;
            }
            if (result.kind === 'ok') {
                queries.clear();
                resetToasts();
                setProfile(result.data);
                setReason(null);
            } else {
                setIssue(
                    result.kind === 'unavailable'
                        ? result.reason
                        : result.message,
                );
            }

            return result;
        })().finally(() => {
            if (loginTask.current === task) {
                loginTask.current = null;
            }
        });
        loginTask.current = task;

        return task;
    }

    async function logout() {
        clear(false);
        await finishLogout();
    }

    async function refresh() {
        const generation = revision.current;
        const result = await runtime.services.auth.profile();
        if (generation !== revision.current) {
            return;
        }
        if (result.kind === 'ok') {
            setProfile(result.data);
        } else {
            // After editing our own permissions, an unknown profile cannot keep old access.
            expire();
        }
    }

    return (
        <Context.Provider
            value={{
                profile,
                pending,
                issue,
                reason,
                login,
                logout,
                expire,
                refresh,
            }}
        >
            {children}
        </Context.Provider>
    );
}
