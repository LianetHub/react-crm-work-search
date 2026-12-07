import { useNarrowViewport } from '@/app/use-narrow-viewport';
import {
  AccountLeaveDialog,
  AccountFormView,
  type AccountFormState,
} from '@/features/accounts';
import { useSearchParams } from 'react-router-dom';
import { Shell } from '@/widgets/shell';
import { AccountsView } from '@/widgets/accounts-table';
import type { Account, AccountInput } from '@/shared/api/contracts';

/** Exact synthetic Figma content; never used by the runtime service. */
export function AccountsFixture() {
  const narrow = useNarrowViewport();
  const [params] = useSearchParams(),
    state = params.get('state') ?? 'list',
    noop = () => {};
  const accounts: Account[] = [
    ['001', 'Алексей', 'alexey001', 'client', '14:26'],
    ['002', 'Марина', 'marina002', 'client', '13:15'],
    ['ADM 001', 'Ирина', 'irina.admin', 'admin', '14:32'],
    ['ADM 002', 'Дмитрий', 'dmitry.admin', 'admin', '14:28'],
  ].map(([id, displayName, username, role, time]) => ({
    id,
    displayName,
    username,
    role: role as Account['role'],
    createdAt: '2026-12-05T00:00:00Z',
    lastActiveAt: time,
  }));
  if (state === 'users' || state === 'admins') {
    const role = state === 'users' ? 'client' : 'admin';
    const selected = accounts.filter((a) => a.role === role);
    accounts.splice(
      0,
      accounts.length,
      ...selected,
      ...['Олег', 'Анна'].map((displayName, i) => ({
        id: (role === 'admin' ? 'ADM ' : '') + '00' + (i + 3),
        displayName,
        username:
          role === 'admin'
            ? i
              ? 'anna.admin'
              : 'oleg.admin'
            : i
              ? 'anna003'
              : 'oleg003',
        role: role as Account['role'],
        createdAt: '2026-12-05T00:00:00Z',
        lastActiveAt: '12:00',
      })),
    );
  }
  const draft: AccountInput = {
    displayName: state === 'new' ? '' : 'Ирина Смирнова',
    username:
      state === 'new'
        ? ''
        : state === 'confirm'
          ? 'irina.smirnova.admin'
          : 'irina',
    password: state === 'new' || state === 'success' ? '' : 'demopassword',
    role: state === 'admin' || state === 'confirm' ? 'admin' : 'client',
  };
  const list = [
    'copied',
    'copyerror',
    'list',
    'loading',
    'empty',
    'error',
    'offline',
    'users',
    'admins',
  ].includes(state);
  return (
    <Shell
      activePath="/admin/accounts"
      profile={{
        id: '001',
        username: 'figma',
        displayName: 'Ирина',
        role: 'admin',
      }}
      avatarLabel="ИС"
      onLogout={noop}
    >
      {list ? (
        <AccountsView
          state={
            ['list', 'users', 'admins', 'copied', 'copyerror'].includes(state)
              ? 'ready'
              : (state as 'loading' | 'empty' | 'error' | 'offline')
          }
          role={
            (state === 'empty' && !narrow) || state === 'users'
              ? 'client'
              : state === 'admins'
                ? 'admin'
                : undefined
          }
          count={
            narrow || params.has('pagination')
              ? state === 'admins'
                ? 4
                : state === 'users'
                  ? 24
                  : 28
              : undefined
          }
          onPage={noop}
          notice={
            state === 'copied'
              ? 'Логин скопирован.'
              : state === 'copyerror'
                ? 'Не удалось скопировать. Выделите логин и скопируйте вручную.'
                : undefined
          }
          accounts={accounts}
          summary={{ users: 24, administrators: 4, activeToday: 18 }}
          activity={(account) => 'Сегодня, ' + account.lastActiveAt}
          onRole={noop}
          onCreate={noop}
          onRetry={noop}
          onCopy={noop}
          onActivity={noop}
        />
      ) : (
        <AccountFormView
          state={
            state === 'createerror'
              ? 'error'
              : ['confirm', 'admin', 'unsaved'].includes(state)
                ? 'new'
                : (state as AccountFormState)
          }
          draft={draft}
          created={
            state === 'success'
              ? {
                  displayName: draft.displayName,
                  username: draft.username,
                  role: draft.role,
                  id: '025',
                  createdAt: '2026-12-05T00:00:00Z',
                  lastActiveAt: null,
                }
              : undefined
          }
          errors={
            state === 'invalid'
              ? { username: 'Логин irina уже занят. Выберите другой логин.' }
              : undefined
          }
          confirmAdmin={state === 'confirm'}
          onChange={noop}
          onSubmit={noop}
          onCancel={noop}
          onAnother={noop}
          onConfirm={noop}
          onCloseConfirm={noop}
        />
      )}
      {state === 'unsaved' && (
        <AccountLeaveDialog onClose={noop} onLeave={noop} />
      )}
    </Shell>
  );
}
