import { Text, Title } from '@/shared/ui/typography';
import type { SubmitEvent, Ref } from 'react';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Logo } from '@/shared/ui/logo';
import { TextField } from '@/shared/ui/text-field';
import { ToastNotice } from '@/shared/ui/toasts';
import { loginPageStyles as styles } from '@/pages/login/styles';
import {
    loginNotice,
    loginButtonLabel,
    type LoginState,
} from '../model/login-state';

export type LoginCredentials = { username: string; password: string };
interface Props {
    username: string;
    password: string;
    state: LoginState;
    usernameError?: string;
    passwordError?: string;
    onUsername: (value: string) => void;
    onPassword: (value: string) => void;
    onSubmit: (credentials: LoginCredentials) => void;
    usernameRef?: Ref<HTMLInputElement>;
    passwordRef?: Ref<HTMLInputElement>;
}
export function LoginForm({
    username,
    password,
    state,
    usernameError,
    passwordError,
    onUsername,
    onPassword,
    onSubmit,
    usernameRef,
    passwordRef,
}: Props) {
    const pending = state === 'loading';
    const notice = loginNotice(state);

    function submit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (pending) {
            return;
        }
        // Autofill may update the fields without dispatching React's change event.
        const data = new FormData(event.currentTarget);
        onSubmit({
            username: String(data.get('login-username') ?? ''),
            password: String(data.get('login-password') ?? ''),
        });
    }

    return (
        <main
            className={`crm-element crm-main ${styles.login}`}
            data-login-state={state}
        >
            <div
                className={`crm-element crm-layout ${styles.panel}`}
                data-login-panel
            >
                <Logo />
                <form
                    className={`crm-element crm-form ${styles.form}`}
                    onSubmit={submit}
                    noValidate
                    aria-busy={pending}
                >
                    <header
                        className={`crm-element crm-header ${styles.intro}`}
                    >
                        <Title as="h1" className="crm-element crm-title">
                            Войдите в рабочий кабинет
                        </Title>
                        <Text as="p" className="crm-element crm-text">
                            Все резюме, контакты и результаты общения
                            <br
                                className={`crm-element crm-line-break ${styles.desktopBreak}`}
                            />{' '}
                            с кандидатами — в одном месте.
                        </Text>
                    </header>
                    <TextField
                        appearance="auth"
                        id="login-username"
                        label="Логин"
                        placeholder="Введите ваш логин"
                        value={username}
                        onChange={onUsername}
                        error={usernameError}
                        autoComplete="username"
                        inputRef={usernameRef}
                        readOnly={pending}
                    />
                    <TextField
                        appearance="auth"
                        id="login-password"
                        label="Пароль"
                        placeholder="Введите пароль"
                        value={password}
                        onChange={onPassword}
                        error={passwordError}
                        autoComplete="current-password"
                        inputRef={passwordRef}
                        type="password"
                        readOnly={pending}
                    />
                    {notice && (
                        <ToastNotice
                            tone={state === 'expired' ? 'warning' : 'danger'}
                            title={notice}
                        />
                    )}
                    <Button
                        className={styles.submit}
                        variant="primary"
                        type="submit"
                        pending={pending}
                        icon={
                            state === 'server' ? (
                                <ArrowClockwiseIcon
                                    className="crm-element crm-icon"
                                    data-refresh-icon
                                    size={20}
                                />
                            ) : undefined
                        }
                    >
                        {loginButtonLabel(state)}
                    </Button>
                    <Text
                        as="p"
                        className={`crm-element crm-text ${styles.hint}`}
                    >
                        Логин и пароль выдаёт администратор.
                        <br className="crm-element crm-line-break" />
                        Если не получается войти, обратитесь к нему.
                    </Text>
                </form>
            </div>
        </main>
    );
}
