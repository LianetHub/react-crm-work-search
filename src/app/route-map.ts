import type { Role } from '@/shared/api/contracts';

export type PageId =
    | 'candidates'
    | 'candidate'
    | 'notifications'
    | 'subscriptions'
    | 'queue'
    | 'moderation'
    | 'import'
    | 'autoload'
    | 'regions'
    | 'accounts'
    | 'account-new'
    | 'account-detail'
    | 'statistics'
    | 'settings'
    | 'activity';

export type RouteMatch =
    | { kind: 'page'; page: PageId; id?: number }
    | { kind: 'redirect'; to: string }
    | { kind: 'error'; code: 403 | 404 };

export const homeFor = (role: Role) =>
    role === 'admin' ? '/admin/resumes' : '/app/candidates';

const aliases: Readonly<Record<string, string>> = {
    '/client': '/app/candidates',
    '/client/candidates': '/app/candidates',
    '/client/notifications': '/app/notifications',
    '/client/subscriptions': '/app/subscriptions',
    '/admin/queue': '/admin/resumes',
    '/admin/intake': '/admin/resumes/import',
    '/admin/cities': '/admin/regions',
    '/admin/settings/autoload': '/admin/autoload',
    '/admin/settings/telegram': '/admin/settings/appearance',
    '/admin/settings': '/admin/settings/appearance',
    '/admin/settings/support': '/admin/settings/appearance',
    '/admin/audit': '/admin/activity',
    '/app': '/app/candidates',
    '/admin': '/admin/resumes',
};

const pages: Readonly<Record<string, PageId>> = {
    '/app/candidates': 'candidates',
    '/app/notifications': 'notifications',
    '/app/subscriptions': 'subscriptions',
    '/admin/resumes': 'queue',
    '/admin/resumes/import': 'import',
    '/admin/autoload': 'autoload',
    '/admin/regions': 'regions',

    '/admin/settings/appearance': 'settings',
    '/admin/accounts': 'accounts',
    '/admin/accounts/new': 'account-new',
    '/admin/statistics': 'statistics',
    '/admin/activity': 'activity',
};

/** Recognize paths before session restoration; check role access once it is known. */
export function resolveRoute(pathname: string, role?: Role): RouteMatch {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

    if (path === '/') {
        return { kind: 'redirect', to: role ? homeFor(role) : '/login' };
    }

    const target = aliases[path] ?? path;
    const isAdminPath = /^\/admin(?:\/|$)/.test(target);
    const isAppPath = /^\/app(?:\/|$)/.test(target);
    const detail =
        /^\/(app\/candidates|admin\/resumes|admin\/accounts)\/([1-9]\d*)$/.exec(
            path,
        );
    const validDetail = detail && Number.isSafeInteger(Number(detail[2]));

    if (!aliases[path] && !pages[path] && !validDetail) {
        return { kind: 'error', code: 404 };
    }

    if (
        role &&
        ((isAdminPath && role !== 'admin') || (isAppPath && role !== 'client'))
    ) {
        return { kind: 'error', code: 403 };
    }

    if (aliases[path]) {
        return { kind: 'redirect', to: target };
    }

    if (pages[path]) {
        return { kind: 'page', page: pages[path] };
    }

    if (validDetail) {
        let page: PageId = 'moderation';
        if (detail[1] === 'app/candidates') {
            page = 'candidate';
        }
        if (detail[1] === 'admin/accounts') {
            page = 'account-detail';
        }
        return { kind: 'page', page, id: Number(detail[2]) };
    }

    return { kind: 'error', code: 404 };
}

export function safeReturnTo(
    role: Role,
    next: string | null | undefined,
): string {
    const fallback = homeFor(role);

    // Reject controls and backslashes before URL normalization (open-redirect defense).
    // eslint-disable-next-line no-control-regex -- intentional control-char filter
    const hasUnsafeChars = Boolean(next && /[\\\u0000-\u0020]/.test(next));

    if (
        !next ||
        !next.startsWith('/') ||
        next.startsWith('//') ||
        hasUnsafeChars ||
        /%5c|%0[ad]/i.test(next)
    ) {
        return fallback;
    }

    try {
        const url = new URL(next, 'https://crm.invalid');
        if (url.origin !== 'https://crm.invalid') {
            return fallback;
        }

        const result = resolveRoute(url.pathname, role);
        if (result.kind === 'error') {
            return fallback;
        }

        const pathname = result.kind === 'redirect' ? result.to : url.pathname;

        return `${pathname}${url.search}${url.hash}`;
    } catch {
        return fallback;
    }
}
