import type { AccountsResultContext } from './types';

export interface AccountsResultMessage {
    title: string;
    text: string;
    actionLabel: string;
}

export function getAccountsResultMessage({
    state,
    role,
    narrow,
}: AccountsResultContext): AccountsResultMessage {
    if (state === 'empty') {
        if (narrow) {
            return {
                title: 'Аккаунты не найдены',
                text: 'Измените фильтр роли или создайте аккаунт.',
                actionLabel: 'Все аккаунты',
            };
        }

        if (role === 'client') {
            return {
                title: 'Пользователей пока нет',
                text: 'Создайте первый клиентский аккаунт. Аккаунты администраторов доступны в соседней вкладке.',
                actionLabel: 'Создать аккаунт',
            };
        }

        if (role === 'admin') {
            return {
                title: 'Администраторов пока нет',
                text: 'Измените фильтр роли или создайте аккаунт.',
                actionLabel: 'Создать аккаунт',
            };
        }

        return {
            title: 'Аккаунтов пока нет',
            text: 'Измените фильтр роли или создайте аккаунт.',
            actionLabel: 'Создать аккаунт',
        };
    }

    if (state === 'offline') {
        return {
            title: 'Нет соединения',
            text: narrow
                ? 'Проверьте соединение и повторите попытку.'
                : 'Проверьте интернет и повторите загрузку.',
            actionLabel: 'Повторить загрузку',
        };
    }

    if (state === 'unavailable') {
        return {
            title: 'Не удалось загрузить аккаунты',
            text: 'Список аккаунтов пока недоступен. Попробуйте позже.',
            actionLabel: 'Повторить загрузку',
        };
    }

    return {
        title: 'Не удалось загрузить аккаунты',
        text: narrow
            ? 'Проверьте соединение и повторите попытку.'
            : 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
        actionLabel: 'Повторить загрузку',
    };
}
