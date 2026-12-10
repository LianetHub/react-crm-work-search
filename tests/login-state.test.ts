import { describe, expect, it } from 'vitest';
import {
    loginNotice,
    loginButtonLabel,
    type LoginState,
} from '../src/features/auth/model/login-state';

describe('login feedback', () => {
    it.each<[LoginState, string | null, string]>([
        ['default', null, 'Войти в кабинет'],
        ['loading', null, 'Войти в кабинет'],
        ['invalid', null, 'Войти в кабинет'],
        ['credentials', 'Неверный логин или пароль', 'Войти в кабинет'],
        [
            'server',
            'Сервис временно недоступен. Повторите попытку.',
            'Повторить вход',
        ],
        ['expired', 'Войдите снова, чтобы продолжить работу.', 'Войти снова'],
        [
            'unavailable',
            'Вход пока недоступен. Обратитесь к администратору.',
            'Войти в кабинет',
        ],
    ])('preserves the notice and action for %s', (state, notice, button) => {
        expect(loginNotice(state)).toBe(notice);
        expect(loginButtonLabel(state)).toBe(button);
    });
});
