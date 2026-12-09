import { AccountsView } from '@/widgets/accounts-table';
import { AccountFormView } from '@/features/accounts';
import { useAccountsPage } from '../model/use-accounts-page';
import { useAccountCreatePage } from '../model/use-account-create-page';

export function AccountsPage() {
    const view = useAccountsPage();

    return <AccountsView {...view} />;
}

export function AccountCreatePage() {
    const view = useAccountCreatePage();

    return <AccountFormView {...view} />;
}
