import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession, useNavigationGuard } from '@/app/hooks';
import type { Account, AccountInput, Result } from '@/shared/api/contracts';
import type {
    AccountFormViewProps,
    AccountFormState,
} from '@/features/accounts';

const emptyDraft = (): AccountInput => ({
    displayName: '',
    username: '',
    password: '',
    role: 'client',
});

export function useAccountCreatePage(): AccountFormViewProps {
    const { profile } = useServiceSession();

    const navigate = useNavigate();

    const location = useLocation();

    const cache = useQueryClient();

    const guard = useNavigationGuard();

    const [draft, setDraft] = useState(emptyDraft);

    const [state, setState] = useState<AccountFormState>('new');

    const [errors, setErrors] = useState<Record<string, string>>({});

    const [message, setMessage] = useState<string>();

    const [confirm, setConfirm] = useState(false);

    const locked = useRef(false);

    const alive = useRef(true);

    const discarded = useRef(false);

    const actor = useRef(profile?.id);

    useLayoutEffect(() => {
        actor.current = profile?.id;
    }, [profile?.id]);

    useLayoutEffect(() => {
        alive.current = true;

        return () => {
            alive.current = false;
        };
    }, []);

    const dirty =
        state !== 'success' &&
        Boolean(
            draft.displayName ||
            draft.username ||
            draft.password ||
            draft.role !== 'client',
        );

    useLayoutEffect(
        () =>
            guard.register({
                get dirty() {
                    return !discarded.current && dirty;
                },
                get busy() {
                    return locked.current;
                },
                subject: 'account',
                save: async () => false,
                discard: () => {
                    discarded.current = true;
                    setDraft(emptyDraft());
                },
            }),
        [guard, dirty, state],
    );

    function change(patch: Partial<AccountInput>) {
        if (locked.current) {
            return;
        }
        discarded.current = false;
        setDraft((d) => ({ ...d, ...patch }));
        setErrors({});
        setMessage(undefined);
        setState('new');
    }

    function validate() {
        const next: Record<string, string> = {};
        if (!draft.displayName.trim()) {
            next.displayName = 'Введите имя';
        }
        if (!draft.username.trim()) {
            next.username = 'Введите логин';
        }
        if (!draft.password.trim()) {
            next.password = 'Введите пароль';
        }
        setErrors(next);
        if (Object.keys(next).length) {
            setState('invalid');

            return false;
        }

        return true;
    }

    async function create() {
        if (locked.current || !validate()) {
            return;
        }
        const owner = profile?.id;
        const snapshot = { ...draft };
        locked.current = true;
        setConfirm(false);
        setState('creating');
        setMessage(undefined);
        // Let the spinner remain visible even when an unsupported API fails immediately.
        const pendingFeedback = new Promise<void>((resolve) => {
            window.setTimeout(resolve, 300);
        });
        let result: Result<Account>;
        try {
            result = await runtime.services.accounts.create(snapshot);
        } catch {
            result = {
                kind: 'error',
                code: 'network',
                message: 'Проверьте соединение и повторите попытку.',
            };
        } finally {
            snapshot.password = '';
            await pendingFeedback;
        }
        locked.current = false;
        if (!alive.current || owner !== actor.current) {
            return;
        }
        if (result.kind === 'ok') {
            setDraft(emptyDraft());
            setErrors({});
            setState('success');
            discarded.current = true;
            void cache.invalidateQueries({ queryKey: ['accounts'] });
            void cache.invalidateQueries({ queryKey: ['account-summary'] });
            void cache.invalidateQueries({ queryKey: ['audit'] });
        } else if (result.kind === 'error' && result.code === 'validation') {
            setErrors({
                ...result.fields,
                ...(result.status === 409
                    ? {
                          username: `Логин ${draft.username.trim()} уже занят. Выберите другой логин.`,
                      }
                    : {}),
            });
            setState('invalid');
        } else {
            setState('error');
            setMessage(
                result.kind === 'unavailable' ? result.reason : result.message,
            );
        }
    }

    function submit() {
        if (locked.current || !validate()) {
            return;
        }
        if (draft.role === 'admin') {
            setConfirm(true);
        } else {
            void create();
        }
    }

    const previous =
        typeof location.state?.returnTo === 'string'
            ? location.state.returnTo
            : '/admin/accounts';

    const back =
        previous === '/admin/accounts' ||
        previous.startsWith('/admin/accounts?')
            ? previous
            : '/admin/accounts';

    return {
        state,
        draft,
        errors,
        message,
        confirmAdmin: confirm,
        onChange: change,
        onSubmit: submit,
        onConfirm: () => void create(),
        onCloseConfirm: () => setConfirm(false),
        onCancel: () => navigate(back),
    };
}
