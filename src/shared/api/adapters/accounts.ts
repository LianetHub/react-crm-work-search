import type { Services, Account } from '../contracts';
import type { AdminUser, AdminUserManage } from '../generated/dto';
import type { WireClient } from '../wire';
import { map, page } from '../mappers';
import { mapActiveSubscriptions } from '../auth-wire';

function account(data: AdminUser | AdminUserManage): Account {
    return {
        id: String(data.id),
        username: data.username,
        displayName: data.username,
        email: data.email,
        role: data.is_staff ? 'admin' : 'client',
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
                        query: { page: query.page, page_size: query.pageSize },
                    }),
                    (data) => page(data, account),
                ),
            detail: async (id) =>
                map(
                    await wire('admin_users_retrieve', { path: { id } }),
                    (data) => ({
                        ...account(data),
                        subscriptions: mapActiveSubscriptions(
                            data.active_subscriptions,
                        ),
                    }),
                ),
            create: async (input) =>
                map(
                    await wire('admin_users_create', {
                        body: {
                            username: input.username,
                            password: input.password,
                            first_name: input.displayName || undefined,
                            email: input.email,
                            is_staff: input.role === 'admin',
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
                            email: input.email,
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
