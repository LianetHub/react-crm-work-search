import type { Role } from '@/shared/api/contracts';
export const ACCOUNT_PAGE_SIZE = 4;
export function accountLocation(search: string): { role?: Role; page: number } {
  const params = new URLSearchParams(search),
    raw = params.get('page'),
    page = raw && /^\d+$/.test(raw) ? Number(raw) : 1;
  return {
    role:
      params.get('role') === 'user'
        ? 'client'
        : params.get('role') === 'admin'
          ? 'admin'
          : undefined,
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}
export function accountsUrl({ role, page }: { role?: Role; page: number }) {
  const params = new URLSearchParams();
  if (role) {
    params.set('role', role === 'client' ? 'user' : 'admin');
  }
  if (page > 1) {
    params.set('page', String(page));
  }
  return '/admin/accounts' + (params.size ? '?' + params : '');
}
