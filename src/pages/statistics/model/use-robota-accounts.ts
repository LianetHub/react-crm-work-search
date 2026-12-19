import { useState } from 'react';
import { runtime } from '@/app/runtime';
import type { RobotaAccount, RobotaCredentials } from '@/shared/api/parsers';
import { useParserList } from './use-parser-list';
import { useParserQuery } from './use-parser-query';
import { time } from './parser-display';

type Editor =
    | { kind: 'new' }
    | { kind: 'edit'; id: number }
    | { kind: 'delete'; account: RobotaAccount };
const service = runtime.services.parsers;

export function useRobotaAccounts() {
    const list = useParserList('accounts', service.accounts);
    const [editor, setEditor] = useState<Editor | null>(null);
    function open(value: Editor | null) {
        list.clearFields();
        setEditor(value);
    }

    async function save(
        { username, password }: RobotaCredentials,
        original?: RobotaAccount,
    ) {
        const login = username.trim();
        const change = original ? 'edit' : 'add';
        const success = original ? 'Аккаунт изменён' : 'Аккаунт создан';
        const result = await list.run(
            () => {
                if (!original) {
                    return service.createAccount({ username: login, password });
                }
                return service.updateAccount(original.id, {
                    username: original.username === login ? undefined : login,
                    password: password || undefined,
                });
            },
            success,
            change,
        );
        if (result) {
            open(null);
        }
    }

    async function remove() {
        if (
            editor?.kind === 'delete' &&
            (await list.run(
                () => service.deleteAccount(editor.account.id),
                'Аккаунт удалён',
                'remove',
            ))
        ) {
            open(null);
        }
    }

    return {
        editor,
        list,
        save,
        remove,
        create: () => open({ kind: 'new' }),
        close: () => open(null),
        rows: list.data?.items.map((account) => ({
            id: account.id,
            username: account.username,
            authorization: account.authorizedAt
                ? 'Авторизация ' + time(account.authorizedAt)
                : 'Нет данных об авторизации',
            edit: () => open({ kind: 'edit', id: account.id }),
            remove: () => open({ kind: 'delete', account }),
        })),
    };
}

export function useRobotaDetail(id: number) {
    return useParserQuery(['account-detail', id], () => service.account(id));
}
export type RobotaModel = ReturnType<typeof useRobotaAccounts>;
export type { RobotaAccount };
