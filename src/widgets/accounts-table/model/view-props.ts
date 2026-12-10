import type { Account, AccountSummary, Role } from '@/shared/api/contracts';
import type { AccountsViewState } from '../model';

export interface AccountsViewProps {
    state: AccountsViewState;
    refreshing?: boolean;
    canCreate?: boolean;
    role?: Role;
    accounts: Account[];
    summary?: AccountSummary;
    message?: string;
    notice?: string;
    page?: number;
    count?: number;
    activity: (account: Account) => string;
    onRole: (role?: Role) => void;
    onCreate: () => void;
    onRetry: () => void;
    onCopy: (account: Account) => void;
    onActivity: (account: Account) => void;
    onPage?: (page: number) => void;
}
