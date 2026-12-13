import type { Role } from '@/shared/api/contracts';

export const ACCOUNT_PAGE_SIZE = 4;
export function accountLocation(search: string): {
    role?: Role;
    page: number;
    otherPage: number;
} {
    const params = new URLSearchParams(search);
    const raw = params.get('page');
    const page = raw && /^\d+$/.test(raw) ? Number(raw) : 1;

    function getRole(): 'client' | 'admin' | undefined {
        switch (params.get('role')) {
            case 'user':
                return 'client';
            case 'admin':
                return 'admin';
            default:
                return undefined;
        }
    }

    return {
        role: getRole(),
        otherPage: Math.max(
            1,
            Number.isSafeInteger(Number(params.get('otherPage')))
                ? Number(params.get('otherPage'))
                : 1,
        ),
        page: Number.isSafeInteger(page) && page > 0 ? page : 1,
    };
}
export function accountsUrl({
    role,
    page,
    otherPage = 1,
}: {
    role?: Role;
    page: number;
    otherPage?: number;
}) {
    const params = new URLSearchParams();
    if (role) {
        params.set('role', role === 'client' ? 'user' : 'admin');
    }
    if (otherPage > 1) {
        params.set('otherPage', String(otherPage));
    }
    if (page > 1) {
        params.set('page', String(page));
    }

    return '/admin/accounts' + (params.size ? '?' + params : '');
}
