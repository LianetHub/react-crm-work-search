import { useNarrowViewport } from '@/shared/lib/hooks';
import { getAccountsResultMessage } from '../model';
import type { AccountsViewProps } from '../model/view-props';

export function useAccountsView({
    state,
    role,
    onRole,
    onCreate,
    onRetry,
}: AccountsViewProps) {
    const narrow = useNarrowViewport();
    const ready = state === 'ready';

    const resultMessage = getAccountsResultMessage({ state, role, narrow });

    function getResultAction() {
        if (state === 'empty') {
            if (narrow) {
                return () => onRole(undefined);
            }

            return onCreate;
        }

        return onRetry;
    }

    return { narrow, ready, resultMessage, getResultAction };
}
