import { useToasts } from '@/shared/ui/toasts';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/use-service-session';
import { useNavigationGuard } from '@/app/use-navigation-guard';
import type {
  Account,
  AccountInput,
  Page,
  Result,
} from '@/shared/api/contracts';
import { AccountsView } from '@/widgets/accounts-table';
import type { AccountsViewState } from '@/widgets/accounts-table';
import {
  AccountFormView,
  type AccountFormState,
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

export function AccountsPage() {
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

  return (
    <AccountsView
      state={state}
      role={role}
      accounts={data?.items ?? []}
      summary={summary.data?.kind === 'ok' ? summary.data.data : undefined}
      count={data?.count ?? 0}
      page={data?.page ?? page}
      refreshing={list.isPlaceholderData}
      message={list.data?.kind === 'unavailable' ? list.data.reason : undefined}
      activity={(account) =>
        account.lastActiveAt
          ? account.lastActiveAt.replace('T', ' ').slice(0, 16) + ' UTC'
          : 'Ещё не входил'
      }
      onRole={(role) => {
        navigate(accountsUrl({ role, page: 1 }));
      }}
      onPage={(page) => {
        navigate(accountsUrl({ role, page }));
      }}
      onCreate={() =>
        navigate('/admin/accounts/new', {
          state: { returnTo: accountsUrl({ role, page }) },
        })
      }
      onRetry={() => {
        void list.refetch();
        void summary.refetch();
      }}
      onCopy={(account) => void copy(account)}
      onActivity={(account) =>
        navigate(
          '/admin/activity?' +
            new URLSearchParams({ username: account.username }),
        )
      }
    />
  );
}
const emptyDraft = (): AccountInput => ({
  displayName: '',
  username: '',
  password: '',
  role: 'client',
});

export function AccountCreatePage() {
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
    const owner = profile?.id,
      snapshot = { ...draft };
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
    previous === '/admin/accounts' || previous.startsWith('/admin/accounts?')
      ? previous
      : '/admin/accounts';
  return (
    <AccountFormView
      state={state}
      draft={draft}
      errors={errors}
      message={message}
      confirmAdmin={confirm}
      onChange={change}
      onSubmit={submit}
      onConfirm={() => void create()}
      onCloseConfirm={() => setConfirm(false)}
      onCancel={() => navigate(back)}
    />
  );
}
