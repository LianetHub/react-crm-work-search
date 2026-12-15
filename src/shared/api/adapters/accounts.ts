import type { Services, Account } from '../contracts';
import type { AdminUser, AdminUserManage } from '../generated/dto';
import type { WireClient } from '../wire';
import { map, page, knownSource } from '../mappers';

function subscriptionState(remaining: number) {
    if (remaining <= 0) {
        return 'expired' as const;
    }
    return remaining <= 7 * 86400000
        ? ('expiring' as const)
        : ('active' as const);
}
function account(data: AdminUser | AdminUserManage): Account {
    return {
        id: String(data.id),
        username: data.username,
        displayName: data.username,
        telegram: data.telegram,
        role:
            data.is_staff || ('is_superuser' in data && data.is_superuser)
                ? 'admin'
                : 'client',
        ...('active_subscriptions' in data
            ? {
                  subscriptions: data.active_subscriptions.map((item) => {
                      const remaining = Date.parse(item.ends_at) - Date.now();
                      return {
                          id: item.id,
                          source: knownSource(item.source),
                          endsAt: item.ends_at,
                          hasHistory: null,
                          state: subscriptionState(remaining),
                      };
                  }),
              }
            : {}),
        ...('date_joined' in data
            ? { createdAt: data.date_joined, lastActiveAt: data.last_login }
            : {}),
    };
}

export function createAccountsServices(
    wire: WireClient,
): Pick<Services, 'accounts'> {
    return {
        accounts: {
            list: async (query) =>
                map(
                    await wire('admin_users_list', {
                        query: {
                            admins_page:
                                query.adminsPage ??
                                (query.role === 'admin' ? query.page : 1),
                            users_page:
                                query.usersPage ??
                                (query.role === 'admin' ? 1 : query.page),
                            page_size: query.pageSize,
                        },
                    }),
                    (data) =>
                        query.role === 'admin'
                            ? page(data.admins, (row) => ({
                                  ...account(row),
                                  role: 'admin' as const,
                              }))
                            : page(data.users, account),
                ),
            detail: async (id) =>
                map(
                    await wire('admin_users_retrieve', { path: { id } }),
                    account,
                ),
            create: async (input) =>
                map(
                    await wire('admin_users_create', {
                        body: {
                            username: input.username,
                            password: input.password,
                            first_name: input.displayName || undefined,
                            telegram: input.telegram,
                            is_staff: input.role === 'admin',
                            is_superuser:
                                input.role === 'admin' &&
                                input.superuser === true,
                        },
                    }),
                    account,
                ),
            update: async (id, input) =>
                map(
                    await wire('admin_users_partial_update', {
                        path: { id },
                        body: {
                            username: input.username,
                            telegram: input.telegram,
                            is_staff:
                                input.role === undefined
                                    ? undefined
                                    : input.role === 'admin',
                        },
                    }),
                    account,
                ),
            password: async (id, password) =>
                map(
                    await wire('admin_users_password_create', {
                        path: { id },
                        body: { password },
                    }),
                    () => undefined,
                ),
        },
    };
}
