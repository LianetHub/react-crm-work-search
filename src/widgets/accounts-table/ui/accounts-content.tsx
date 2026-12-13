import { Link, useLocation } from 'react-router-dom';
import type { FC, ReactNode } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { ArrowClockwiseIcon, UserPlusIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { ResultState } from '@/shared/ui/result-state';
import { SkeletonBar, SkeletonTable } from '@/shared/ui/skeleton';
import { ACCOUNTS_TABLE_WIDTHS, ACCOUNTS_TABLE_COLUMNS } from '../model';
import styles from './accounts.module.scss';
import type { AccountsViewProps } from '../model/view-props';
import type { useAccountsView } from '../model/use-accounts-view';

import type { Account } from '@/shared/api/contracts';
const AccountSubscriptions: FC<{ account: Account }> = ({ account }) => (
    <>
        {account.subscriptions?.map((item) => (
            <div
                key={item.id}
                className={
                    item.state === 'expiring'
                        ? styles.expiring
                        : styles.subscription
                }
            >
                {item.source === 'work' ? 'Work.ua' : 'Robota.ua'} до{' '}
                {item.endsAt &&
                    new Date(item.endsAt).toLocaleDateString('ru-RU', {
                        timeZone: 'Europe/Kyiv',
                    })}
                {item.state === 'expiring' ? ' · истекает' : ''}
            </div>
        ))}
    </>
);
type AccountsContentProps = Pick<
    AccountsViewProps,
    | 'state'
    | 'refreshing'
    | 'role'
    | 'accounts'
    | 'message'
    | 'page'
    | 'count'
    | 'activity'
    | 'onCopy'
    | 'onActivity'
    | 'onPage'
    | 'canCreate'
> &
    ReturnType<typeof useAccountsView> & { footer: ReactNode };

export const AccountsContent: FC<AccountsContentProps> = ({
    state,
    refreshing = false,
    accounts,
    message,
    page = 1,
    count,
    activity,
    onCopy,
    onActivity,
    onPage,
    canCreate,
    narrow,
    ready,
    resultMessage,
    getResultAction,
    footer,
}) => {
    const location = useLocation();
    const stateLink = { returnTo: location.pathname + location.search };
    function getActionIcon() {
        if (narrow) {
            return undefined;
        }
        if (state === 'empty') {
            return <UserPlusIcon className="crm-element crm-icon" size={20} />;
        }

        return (
            <ArrowClockwiseIcon
                className="crm-element crm-icon"
                data-refresh-icon
                size={20}
            />
        );
    }

    if (ready) {
        return (
            <>
                {narrow ? (
                    <div className={`crm-element crm-layout ${styles.cards}`}>
                        {accounts.map((account) => (
                            <article
                                className="crm-element crm-card"
                                key={account.id}
                            >
                                <Title
                                    as="h2"
                                    className="crm-element crm-section-title"
                                >
                                    <Link
                                        className={styles.accountName}
                                        to={`/admin/accounts/${account.id}`}
                                        state={stateLink}
                                    >
                                        {account.username}
                                    </Link>
                                </Title>
                                <AccountSubscriptions account={account} />
                                <Text
                                    as="small"
                                    className="crm-element crm-metadata"
                                >
                                    ID {account.id} ·{' '}
                                    {account.role === 'admin'
                                        ? 'Администратор'
                                        : 'Пользователь'}
                                </Text>
                                <Text
                                    as="small"
                                    className="crm-element crm-metadata"
                                >
                                    {activity(account)}
                                </Text>
                                <Button
                                    variant="secondary"
                                    onClick={() =>
                                        account.role === 'admin'
                                            ? onActivity(account)
                                            : onCopy(account)
                                    }
                                >
                                    {account.role === 'admin'
                                        ? 'История действий'
                                        : 'Копировать логин'}
                                </Button>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className={`crm-element crm-layout ${styles.list}`}>
                        <Title
                            as="h2"
                            className="crm-element crm-section-title"
                        >
                            Список аккаунтов
                        </Title>
                        <div
                            className={`crm-element crm-layout ${styles.tableViewport}`}
                        >
                            <table className="crm-element crm-table">
                                <colgroup className="crm-element crm-table-columns">
                                    {ACCOUNTS_TABLE_WIDTHS.map((width, i) => (
                                        <col
                                            className="crm-element crm-table-column"
                                            key={i}
                                            style={{
                                                width:
                                                    (width / 1220) * 100 + '%',
                                            }}
                                        />
                                    ))}
                                </colgroup>
                                <thead className="crm-element crm-table-head">
                                    <tr className="crm-element crm-table-row">
                                        {ACCOUNTS_TABLE_COLUMNS.map((label) => (
                                            <th
                                                className="crm-element crm-table-heading"
                                                key={label}
                                                scope="col"
                                            >
                                                {label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="crm-element crm-table-body">
                                    {accounts.map((account) => (
                                        <tr
                                            className="crm-element crm-table-row"
                                            key={account.id}
                                        >
                                            <th
                                                className="crm-element crm-table-heading"
                                                scope="row"
                                            >
                                                <Link
                                                    className={
                                                        styles.accountName
                                                    }
                                                    to={`/admin/accounts/${account.id}`}
                                                    state={stateLink}
                                                >
                                                    {account.username}
                                                </Link>
                                                <AccountSubscriptions
                                                    account={account}
                                                />
                                            </th>
                                            <td className="crm-element crm-table-cell">
                                                {account.id}
                                            </td>
                                            <td className="crm-element crm-table-cell">
                                                {account.role === 'admin'
                                                    ? 'Администратор'
                                                    : 'Пользователь'}
                                            </td>
                                            <td className="crm-element crm-table-cell">
                                                {activity(account)}
                                            </td>
                                            <td className="crm-element crm-table-cell">
                                                <button
                                                    className="crm-element crm-action crm-control"
                                                    type="button"
                                                    onClick={() =>
                                                        account.role === 'admin'
                                                            ? onActivity(
                                                                  account,
                                                              )
                                                            : onCopy(account)
                                                    }
                                                >
                                                    {account.role === 'admin'
                                                        ? 'История действий'
                                                        : 'Копировать логин'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {footer}
                    </div>
                )}
                {count !== undefined && count > 4 && (
                    <nav
                        aria-label="Страницы аккаунтов"
                        className={`crm-element crm-navigation ${styles.pagination}`}
                    >
                        <Text as="p" className="crm-element crm-text">
                            {(page - 1) * 4 + 1}–{Math.min(page * 4, count)} из{' '}
                            {count} аккаунтов
                        </Text>
                        <div className="crm-element crm-layout">
                            <Button
                                variant="secondary"
                                disabled={refreshing || page <= 1}
                                onClick={() => onPage?.(page - 1)}
                            >
                                Предыдущие
                            </Button>
                            <Button
                                variant="secondary"
                                disabled={refreshing || page * 4 >= count}
                                onClick={() => onPage?.(page + 1)}
                            >
                                Следующие
                            </Button>
                        </div>
                    </nav>
                )}
                {narrow && footer}
            </>
        );
    }
    if (state === 'loading') {
        return (
            <>
                <div
                    className={`crm-element crm-layout ${(narrow ? styles.cards : styles.list) ?? ''}`}
                    aria-busy="true"
                    aria-label="Загрузка аккаунтов"
                >
                    {narrow ? (
                        Array.from({ length: 4 }, (_, i) => (
                            <article className="crm-element crm-card" key={i}>
                                <SkeletonBar height={28} />
                                <SkeletonBar height={20} />
                                <SkeletonBar height={16} />
                                <SkeletonBar height={16} />
                                <SkeletonBar width="100%" height={44} />
                            </article>
                        ))
                    ) : (
                        <>
                            <Title
                                as="h2"
                                className="crm-element crm-section-title"
                            >
                                Список аккаунтов
                            </Title>
                            <div
                                className={`crm-element crm-layout ${styles.tableViewport}`}
                            >
                                <SkeletonTable
                                    widths={ACCOUNTS_TABLE_WIDTHS}
                                    columns={ACCOUNTS_TABLE_COLUMNS}
                                />
                            </div>
                            {footer}
                        </>
                    )}
                </div>
                <div
                    className={`crm-element crm-layout ${styles.pagination}`}
                    aria-hidden="true"
                >
                    <SkeletonBar width={180} height={20} />
                    <SkeletonBar width={260} height={44} />
                </div>
                {narrow && footer}
            </>
        );
    }

    return (
        <div className={`crm-element crm-layout ${styles.result}`}>
            <ResultState
                title={resultMessage.title}
                text={message ?? resultMessage.text}
                actionLabel={
                    state === 'empty' && !canCreate
                        ? undefined
                        : resultMessage.actionLabel
                }
                actionIcon={getActionIcon()}
                onAction={getResultAction()}
            />
        </div>
    );
};
