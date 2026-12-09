import type { Role } from '@/shared/api/contracts';

export type AccountsViewState =
    | 'ready'
    | 'loading'
    | 'empty'
    | 'error'
    | 'offline'
    | 'unavailable';

export interface AccountsResultContext {
    state: AccountsViewState;
    role: Role | undefined;
    narrow: boolean;
}
