import { Text, Title } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import { ArrowClockwiseIcon, CheckIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { DataTable, TableRow } from '@/shared/ui/data-table';
import { ResultState } from '@/shared/ui/result-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { PageHeader } from '@/shared/ui/page-header';
import { useNarrowViewport } from '@/shared/lib/hooks';
import styles from './notifications.module.scss';

export interface NotificationRowView {
  id: string;
  title: string;
  source: string;
  time: string;
  action: string;
}
export interface NotificationGroupView {
  label: string;
  rows: NotificationRowView[];
}
export type NotificationViewState =
  | 'ready'
  | 'loading'
  | 'empty'
  | 'read'
  | 'unavailable'
  | 'error';
interface Props {
  state: NotificationViewState;
  unread: boolean;
  count: number | undefined;
  groups: NotificationGroupView[];
  onTab: (unread: boolean) => void;
  onReadAll: () => void;
  onOpen: (id: string) => void;
  onRetry: () => void;
  onCandidates: () => void;
  pending?: boolean;
  feedback?: string;
  issue?: string;
}
export function NotificationsView({
  state,
  unread,
  count,
  groups,
  onTab,
  onReadAll,
  onOpen,
  onRetry,
  onCandidates,
  pending = false,
  feedback,
  issue,
}: Props) {
  const narrow = useNarrowViewport();
  const blocked = state === 'error' || state === 'unavailable';
  const messages = {
    empty: [
      'Уведомлений пока нет',
      'Здесь появятся новые кандидаты, напоминания о перезвоне и окончании подписок.',
      'К кандидатам',
    ],
    read: [
      'Все уведомления прочитаны',
      narrow
        ? 'Предыдущие сообщения доступны в разделе «Все».'
        : 'Новых уведомлений нет. Предыдущие сообщения доступны в разделе «Все».',
      'Показать все',
    ],
    unavailable: [
      issue ?? 'Лента уведомлений пока недоступна на сервере',
      'Раздел и вкладки сохранены. Список событий появится после контракта ленты.',
      'Повторить загрузку',
    ],
    error: [
      issue ?? 'Не удалось загрузить уведомления',
      'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
      'Повторить загрузку',
    ],
  };
  function getResultAction() {
    if (blocked) {
      return onRetry;
    }
    if (state === 'read') {
      return () => onTab(false);
    }
    return onCandidates;
  }

  function renderNotificationFeed() {
    switch (state) {
      case 'loading':
        return <Skeleton variant="list" />;
      case 'ready':
        return (
          <>
            <div
              className={`crm-element crm-layout ${styles.feed}`}
              data-notifications-feed
            >
              {groups.map((group, index) => (
                <section
                  className={`crm-element crm-section ${styles.group}`}
                  key={group.label}
                  aria-label={group.label}
                >
                  {index === 0 ? (
                    <Title as="h2" className="crm-element crm-section-title">
                      {group.label}
                    </Title>
                  ) : (
                    <Title as="h3" className="crm-element crm-subheading">
                      {group.label}
                    </Title>
                  )}
                  {narrow ? (
                    group.rows.map((row) => (
                      <article
                        className={`crm-element crm-card ${styles.event}`}
                        key={row.id}
                      >
                        <Title
                          as="h4"
                          className="crm-element crm-detail-heading"
                        >
                          {row.title}
                        </Title>
                        <Text as="p" className="crm-element crm-text">
                          {row.source} ·{' '}
                          {row.time.replace(
                            ', Не прочитано',
                            ' · Не прочитано',
                          )}
                        </Text>
                        <button
                          className={`crm-element crm-action crm-control ${styles.action}`}
                          type="button"
                          disabled={pending}
                          onClick={() => onOpen(row.id)}
                        >
                          {row.action}
                        </button>
                      </article>
                    ))
                  ) : (
                    <DataTable
                      flush
                      emptyText=""
                      header={
                        <div
                          className={`crm-element crm-layout ${styles.columns}`}
                        >
                          {['Событие', 'Источник', 'Время', 'Действие'].map(
                            (label) => (
                              <span
                                className="crm-element crm-content"
                                key={label}
                              >
                                {label}
                              </span>
                            ),
                          )}
                        </div>
                      }
                      rows={group.rows.map((row) => (
                        <TableRow
                          key={row.id}
                          className={styles.row}
                          widths={[460, 180, 220, 360]}
                          cells={[
                            <span
                              className="crm-element crm-content"
                              key="title"
                            >
                              {row.title}
                            </span>,
                            <span
                              className="crm-element crm-content"
                              key="source"
                            >
                              {row.source}
                            </span>,
                            <span
                              className="crm-element crm-content"
                              key="time"
                            >
                              {row.time}
                            </span>,
                            <button
                              key="action"
                              type="button"
                              className={`crm-element crm-action crm-control ${styles.action}`}
                              disabled={pending}
                              onClick={() => onOpen(row.id)}
                            >
                              {row.action}
                            </button>,
                          ]}
                        />
                      ))}
                    />
                  )}
                </section>
              ))}
            </div>
            <aside className={`crm-element crm-aside ${styles.access}`}>
              <Text as="strong" className="crm-element crm-emphasis">
                Только доступные вам источники
              </Text>
              <Text as="p" className="crm-element crm-text">
                {narrow
                  ? 'Новые резюме появляются с учётом активных подписок.'
                  : 'Новые резюме появляются в уведомлениях с учётом активных подписок.'}
              </Text>
            </aside>
          </>
        );
      default:
        return (
          <div
            className={`crm-element crm-layout ${styles.result} ${blocked ? styles.error : ''}`}
          >
            <ResultState
              title={messages[state][0]!}
              text={messages[state][1]}
              actionLabel={messages[state][2]}
              actionIcon={
                blocked && !narrow ? (
                  <ArrowClockwiseIcon
                    className="crm-element crm-icon"
                    data-refresh-icon
                    size={20}
                  />
                ) : undefined
              }
              onAction={getResultAction()}
            />
          </div>
        );
    }
  }

  return (
    <section
      className={`crm-element crm-section ${styles.page}`}
      data-notifications
    >
      <PageHeader
        title="Уведомления"
        subtitle="Новые кандидаты и события ваших подписок"
        className={styles.heading}
      />
      <div className={`crm-element crm-layout ${styles.controls}`}>
        <div
          className={`crm-element crm-layout ${styles.tabs}`}
          role="group"
          aria-label="Уведомления"
        >
          <Button
            variant={unread ? 'secondary' : 'primary'}
            aria-pressed={!unread}
            onClick={() => onTab(false)}
          >
            Все
          </Button>
          <Button
            className={styles.unread}
            variant={unread ? 'primary' : 'secondary'}
            aria-pressed={unread}
            onClick={() => onTab(true)}
          >
            Непрочитанные
            {count != null && (
              <span className={`crm-element crm-content ${styles.badge}`}>
                {count}
              </span>
            )}
          </Button>
        </div>
        {state === 'ready' && (count ?? 0) > 0 && (
          <Button
            className={styles.readAll}
            variant="secondary"
            icon={<CheckIcon className="crm-element crm-icon" size={20} />}
            pending={pending}
            pendingLabel={narrow ? 'Отмечаем прочитанными…' : undefined}
            onClick={onReadAll}
          >
            Прочитать все
          </Button>
        )}
      </div>
      {feedback && <ToastNotice title={feedback} tone="danger" />}
      {renderNotificationFeed()}
    </section>
  );
}
