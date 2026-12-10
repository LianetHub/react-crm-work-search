export type LoginState =
    | 'default'
    | 'loading'
    | 'credentials'
    | 'invalid'
    | 'server'
    | 'expired'
    | 'unavailable';

const NOTICES: Partial<Record<LoginState, string>> = {
    credentials: 'Неверный логин или пароль',
    server: 'Сервис временно недоступен. Повторите попытку.',
    expired: 'Войдите снова, чтобы продолжить работу.',
    unavailable: 'Вход пока недоступен. Обратитесь к администратору.',
};

export function loginNotice(state: LoginState): string | null {
    return NOTICES[state] ?? null;
}

export function loginButtonLabel(state: LoginState): string {
    switch (state) {
        case 'server':
            return 'Повторить вход';
        case 'expired':
            return 'Войти снова';
        default:
            return 'Войти в кабинет';
    }
}
