import { Text, Title } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import { UserPlusIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { SkeletonBar } from '@/shared/ui/skeleton';
import { PageHeader } from '@/shared/ui/page-header';
import { ACCOUNT_METRICS } from '../model';
import styles from './accounts.module.scss';
import type { AccountsViewProps } from '../model/view-props';
import { useAccountsView } from '../model/use-accounts-view';
import { AccountsContent } from './accounts-content';

export type { AccountsViewProps } from '../model/view-props';

export function AccountsView(props: AccountsViewProps) {
    const {
        state,
        refreshing = false,
        role,
        summary,
        notice,
        onRole,
        onCreate,
    } = props;

    const model = useAccountsView(props);
    const { narrow, ready } = model;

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
                        ? 'Пользователи и администраторы'
                        : 'Пользователи и администраторы системы'
                }
                className={styles.heading}
            />
            {notice && <ToastNotice title={notice} tone="success" />}
            {
                <div className={`crm-element crm-layout ${styles.filters}`}>
                    <div
                        className="crm-element crm-layout"
                        role="group"
                        aria-label="Роль аккаунта"
                    >
                        {(
                            [
                                {
                                    role: undefined,
                                    label: narrow ? 'Все' : 'Все аккаунты',
                                },
                                { role: 'client', label: 'Пользователи' },
                                { role: 'admin', label: 'Администраторы' },
                            ] as const
                        ).map((item) => (
                            <Button
                                key={item.label}
                                variant={
                                    role === item.role ? 'primary' : 'secondary'
                                }
                                aria-pressed={role === item.role}
                                onClick={() => onRole(item.role)}
                            >
                                {item.label}
                            </Button>
                        ))}
                    </div>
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
                </div>
            }
            {(ready ||
                state === 'loading' ||
                (narrow && state === 'empty')) && (
                <div className={`crm-element crm-layout ${styles.metrics}`}>
                    {ACCOUNT_METRICS.filter(
                        (m) => state === 'loading' || summary?.[m.key] != null,
                    ).map((m) => (
                        <article className="crm-element crm-card" key={m.label}>
                            <Title
                                as="h2"
                                className="crm-element crm-section-title"
                            >
                                {m.label}
                            </Title>
                            <Text
                                as="strong"
                                className="crm-element crm-emphasis"
                            >
                                {state === 'loading' ? (
                                    <SkeletonBar
                                        height={narrow ? 44 : 52}
                                        width={92}
                                    />
                                ) : (
                                    summary?.[m.key]
                                )}
                            </Text>
                            <Text as="p" className="crm-element crm-text">
                                {m.note}
                            </Text>
                        </article>
                    ))}
                </div>
            )}
            {<AccountsContent {...props} {...model} footer={footer} />}
        </section>
    );
}
