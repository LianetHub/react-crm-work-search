import { useToasts } from '@/shared/ui/toasts';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import type { Account, Page, Result } from '@/shared/api/contracts';
import type {
    AccountsViewProps,
    AccountsViewState,
} from '@/widgets/accounts-table';

import {
    accountLocation,
    accountsUrl,
    ACCOUNT_PAGE_SIZE,
} from '@/features/accounts';

function resolveAccountsViewState(
    isPending: boolean,
    isError: boolean,
    data: Result<Page<Account>> | undefined,
    itemCount: number | undefined,
): AccountsViewState {
    if (isPending) {
        return 'loading';
    }

    if (data?.kind === 'unavailable') {
        return 'unavailable';
    }

    if (data?.kind === 'error' && data.code === 'network') {
        return 'offline';
    }

    if (isError || data?.kind === 'error') {
        return 'error';
    }

    if (itemCount) {
        return 'ready';
    }

    return 'empty';
}

export function useAccountsPage(): AccountsViewProps {
    const location = useLocation();

    const navigate = useNavigate();

    const { profile } = useServiceSession();

    const { notify } = useToasts();

    const { role, page } = accountLocation(location.search);

    const list = useQuery({
        queryKey: ['accounts', profile?.id, role, page],
        queryFn: () =>
            runtime.services.accounts.list({
                page,
                pageSize: ACCOUNT_PAGE_SIZE,
                role,
            }),
        enabled: profile?.role === 'admin',
        // Changing a filter must not replace settled content with the initial skeleton.
        placeholderData: (previous, previousQuery) =>
            previousQuery?.queryKey[1] === profile?.id ? previous : undefined,
    });

    const summary = useQuery({
        queryKey: ['account-summary', profile?.id],
        queryFn: () => runtime.services.accounts.summary(),
        enabled: profile?.role === 'admin',
    });

    const data = list.data?.kind === 'ok' ? list.data.data : undefined;

    useEffect(() => {
        if (!data || list.isPlaceholderData) {
            return;
        }

        const lastPage = Math.max(1, data.totalPages);

        if (page > lastPage) {
            navigate(accountsUrl({ role, page: lastPage }), { replace: true });
        }
    }, [data, page, role, navigate, list.isPlaceholderData]);

    const alive = useRef(true);

    useLayoutEffect(() => {
        alive.current = true;

        return () => {
            alive.current = false;
        };
    }, []);

    async function copy(account: Account) {
        try {
            await navigator.clipboard.writeText(account.username);

            if (alive.current) {
                notify({ title: 'Логин скопирован', tone: 'success' });
            }
        } catch {
            if (alive.current) {
                notify({
                    title: 'Не удалось скопировать',
                    text: 'Выделите логин вручную: ' + account.username,
                    tone: 'danger',
                });
            }
        }
    }

    const state = resolveAccountsViewState(
        list.isPending,
        list.isError,
        list.data,
        data?.items.length,
    );

    return {
        state,
        role,
        accounts: data?.items ?? [],
        summary: summary.data?.kind === 'ok' ? summary.data.data : undefined,
        count: data?.count ?? 0,
        page: data?.page ?? page,
        refreshing: list.isPlaceholderData,
        message:
            list.data?.kind === 'unavailable' ? list.data.reason : undefined,
        activity: (account) =>
            account.lastActiveAt
                ? account.lastActiveAt.replace('T', ' ').slice(0, 16) + ' UTC'
                : 'Ещё не входил',
        onRole: (role) => {
            navigate(accountsUrl({ role, page: 1 }));
        },
        onPage: (page) => {
            navigate(accountsUrl({ role, page }));
        },
        onCreate: () =>
            navigate('/admin/accounts/new', {
                state: { returnTo: accountsUrl({ role, page }) },
            }),
        onRetry: () => {
            void list.refetch();
            void summary.refetch();
        },
        onCopy: (account) => void copy(account),
        onActivity: (account) =>
            navigate(
                '/admin/activity?' +
                    new URLSearchParams({ username: account.username }),
            ),
    };
}
