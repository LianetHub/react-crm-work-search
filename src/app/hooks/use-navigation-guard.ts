import { createContext, useContext } from 'react';

export interface DraftGuard {
    /** The same mounted editor retains its draft when only query/hash changes. */
    preserveDraftOnSearchChange?: boolean;
    dirty: boolean;
    busy: boolean;
    subject?:
        | 'changes'
        | 'moderation'
        | 'import'
        | 'settings'
        | 'application-settings'
        | 'account';
    clearRequired?: boolean;
    confirmBeforeSave?: boolean;
    save: () => Promise<boolean>;
    discard: () => void;
}
export const NavigationGuardContext = createContext<{
    register: (guard: DraftGuard) => () => void;
    request: (action: () => void) => void;
} | null>(null);
export function useNavigationGuard() {
    const value = useContext(NavigationGuardContext);
    if (!value) {
        throw new Error('NavigationGuardProvider is required');
    }

    return value;
}
