import { Text } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import { UserPlusIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { PageHeader } from '@/shared/ui/page-header';
import styles from './accounts.module.scss';
import type { AccountsViewProps } from '../model/view-props';
import { useAccountsView } from '../model/use-accounts-view';
import { AccountsContent } from './accounts-content';

export type { AccountsViewProps } from '../model/view-props';

export function AccountsView(props: AccountsViewProps) {
    const { refreshing = false, notice, onCreate } = props;

    const model = useAccountsView(props);
    const { narrow } = model;

    const footer = (
        <Text as="p" className={`crm-element crm-text ${styles.footer}`}>
            {narrow
                ? 'Уникальный ID присваивается при создании и сохраняется за аккаунтом.'
                : 'Уникальный ID присваивается при создании аккаунта и сохраняется за ним.'}
        </Text>
    );

    return (
        <section
            className={`crm-element crm-section ${styles.page}`}
            data-accounts
            aria-busy={refreshing || undefined}
        >
            <PageHeader
                title="Аккаунты"
                subtitle={
                    narrow
                        ? 'Клиенты и администраторы'
                        : 'Клиенты и администраторы системы'
                }
                className={styles.heading}
            />
            {notice && <ToastNotice title={notice} tone="success" />}
            {
                <div className={`crm-element crm-layout ${styles.filters}`}>
                    <div
                        className="crm-element crm-layout"
                        role="group"
                        aria-label="Группа аккаунтов"
                    >
                        {(['client', 'admin'] as const).map((role) => (
                            <Button
                                key={role}
                                variant={
                                    role === props.role
                                        ? 'primary'
                                        : 'secondary'
                                }
                                aria-pressed={props.role === role}
                                onClick={() => props.onRole(role)}
                            >
                                {role === 'client'
                                    ? 'Клиенты'
                                    : 'Администраторы'}
                            </Button>
                        ))}
                    </div>
                    {props.canCreate && (
                        <Button
                            variant="primary"
                            icon={
                                <UserPlusIcon
                                    className="crm-element crm-icon"
                                    size={20}
                                />
                            }
                            onClick={onCreate}
                        >
                            Создать аккаунт
                        </Button>
                    )}
                </div>
            }

            {<AccountsContent {...props} {...model} footer={footer} />}
        </section>
    );
}
