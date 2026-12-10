import { useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useServiceSession } from '@/app/hooks';
import { safeReturnTo } from '@/app/route-map';
import {
    LoginForm,
    type LoginCredentials,
    type LoginState,
} from '@/features/auth';

export function LoginPage() {
    const session = useServiceSession();
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [state, setState] = useState<LoginState>(() => {
        if (
            params.get('reason') === 'expired' ||
            session.reason === 'expired'
        ) {
            return 'expired';
        }
        if (session.issue) {
            return 'unavailable';
        }

        return 'default';
    });
    const [validate, setValidate] = useState(false);
    const busy = useRef(false);
    const usernameRef = useRef<HTMLInputElement>(null);
    const passwordRef = useRef<HTMLInputElement>(null);
    const usernameError =
        validate && !username.trim() ? 'Введите логин' : undefined;
    const passwordError = validate && !password ? 'Введите пароль' : undefined;

    async function submit({ username, password }: LoginCredentials) {
        if (busy.current) {
            return;
        }
        setUsername(username);
        setPassword(password);
        if (!username.trim() || !password) {
            setValidate(true);
            setState('invalid');
            (!username.trim() ? usernameRef : passwordRef).current?.focus();

            return;
        }
        busy.current = true;
        setValidate(false);
        setState('loading');
        const result = await session.login(username.trim(), password);
        busy.current = false;
        if (result.kind === 'ok') {
            setPassword('');
            navigate(safeReturnTo(result.data.role, params.get('next')), {
                replace: true,
            });

            return;
        }
        if (result.kind === 'unavailable') {
            setState('unavailable');
        } else if (result.status === 401) {
            setState('credentials');
            passwordRef.current?.focus();
        } else {
            setState('server');
        }
    }

    function changeCredentials() {
        if (busy.current) {
            return;
        }
        // Autofill can update both fields but emit a change for only one of them.
        setUsername(usernameRef.current?.value ?? '');
        setPassword(passwordRef.current?.value ?? '');
        if (state === 'credentials') {
            setState('default');
        }
    }

    return (
        <LoginForm
            username={username}
            password={password}
            state={state}
            usernameError={usernameError}
            passwordError={passwordError}
            onUsername={changeCredentials}
            onPassword={changeCredentials}
            onSubmit={(credentials) => void submit(credentials)}
            usernameRef={usernameRef}
            passwordRef={passwordRef}
        />
    );
}
