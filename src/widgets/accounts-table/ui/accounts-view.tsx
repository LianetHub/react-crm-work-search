import { Text, Title } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import { ArrowClockwiseIcon, UserPlusIcon } from '@phosphor-icons/react';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { Button } from '@/shared/ui/button';
import { ResultState } from '@/shared/ui/result-state';
import { SkeletonBar, SkeletonTable } from '@/shared/ui/skeleton';
import { PageHeader } from '@/shared/ui/page-header';
import type { Account, AccountSummary, Role } from '@/shared/api/contracts';
import {
  getAccountsResultMessage,
  ACCOUNT_METRICS,
  ACCOUNTS_TABLE_WIDTHS,
  ACCOUNTS_TABLE_COLUMNS,
} from '../model';
import type { AccountsViewState } from '../model';
import styles from './accounts.module.scss';

export interface AccountsViewProps {
  state: AccountsViewState;
  refreshing?: boolean;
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
export function AccountsView({
  state,
  refreshing = false,
  role,
  accounts,
  summary,
  message,
  notice,
  page = 1,
  count,
  activity,
  onRole,
  onCreate,
  onRetry,
  onCopy,
  onActivity,
  onPage,
}: AccountsViewProps) {
  const narrow = useNarrowViewport(),
    ready = state === 'ready';
  const footer = (
    <Text as="p" className={`crm-element crm-text ${styles.footer}`}>
      {narrow
        ? 'Уникальный ID присваивается при создании и сохраняется за аккаунтом.'
        : 'Уникальный ID присваивается при создании аккаунта и сохраняется за ним.'}
    </Text>
  );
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

  function renderAccountsContent() {
    if (ready) {
      return (
        <>
          {narrow ? (
            <div className={`crm-element crm-layout ${styles.cards}`}>
              {accounts.map((account) => (
                <article className="crm-element crm-card" key={account.id}>
                  <Title as="h2" className="crm-element crm-section-title">
                    {account.displayName}
                  </Title>
                  <Text as="p" className="crm-element crm-text">
                    {account.username}
                  </Text>
                  <Text as="small" className="crm-element crm-metadata">
                    ID {account.id} ·{' '}
                    {account.role === 'admin'
                      ? 'Администратор'
                      : 'Пользователь'}
                  </Text>
                  <Text as="small" className="crm-element crm-metadata">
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
              <Title as="h2" className="crm-element crm-section-title">
                Список аккаунтов
              </Title>
              <div className={`crm-element crm-layout ${styles.tableViewport}`}>
                <table className="crm-element crm-table">
                  <colgroup className="crm-element crm-table-columns">
                    {ACCOUNTS_TABLE_WIDTHS.map((width, i) => (
                      <col
                        className="crm-element crm-table-column"
                        key={i}
                        style={{ width: (width / 1220) * 100 + '%' }}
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
                          {account.displayName}, {account.username}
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
                                ? onActivity(account)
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
                {(page - 1) * 4 + 1}–{Math.min(page * 4, count)} из {count}{' '}
                аккаунтов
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
                <Title as="h2" className="crm-element crm-section-title">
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
          actionLabel={resultMessage.actionLabel}
          actionIcon={getActionIcon()}
          onAction={getResultAction()}
        />
      </div>
    );
  }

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
                { role: undefined, label: narrow ? 'Все' : 'Все аккаунты' },
                { role: 'client', label: 'Пользователи' },
                { role: 'admin', label: 'Администраторы' },
              ] as const
            ).map((item) => (
              <Button
                key={item.label}
                variant={role === item.role ? 'primary' : 'secondary'}
                aria-pressed={role === item.role}
                onClick={() => onRole(item.role)}
              >
                {item.label}
              </Button>
            ))}
          </div>
          <Button
            variant="primary"
            icon={<UserPlusIcon className="crm-element crm-icon" size={20} />}
            onClick={onCreate}
          >
            Создать аккаунт
          </Button>
        </div>
      }
      {(ready || state === 'loading' || (narrow && state === 'empty')) && (
        <div className={`crm-element crm-layout ${styles.metrics}`}>
          {ACCOUNT_METRICS.filter(
            (m) => state === 'loading' || summary?.[m.key] != null,
          ).map((m) => (
            <article className="crm-element crm-card" key={m.label}>
              <Title as="h2" className="crm-element crm-section-title">
                {m.label}
              </Title>
              <Text as="strong" className="crm-element crm-emphasis">
                {state === 'loading' ? (
                  <SkeletonBar height={narrow ? 44 : 52} width={92} />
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
      {renderAccountsContent()}
    </section>
  );
}
