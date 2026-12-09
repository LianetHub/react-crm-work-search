import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { DataTable, TableRow } from '@/shared/ui/data-table';
import { ResultState } from '@/shared/ui/result-state';
import { Skeleton } from '@/shared/ui/skeleton';
import styles from './notifications.module.scss';
import type { NotificationsViewProps } from '../model/types';
import type { useNotificationsView } from '../model/use-notifications-view';

type NotificationContentProps = Pick<
    NotificationsViewProps,
    'state' | 'groups' | 'onOpen' | 'pending'
> &
    ReturnType<typeof useNotificationsView>;

export const NotificationContent: FC<NotificationContentProps> = ({
    state,
    groups,
    onOpen,
    pending = false,
    narrow,
    blocked,
    messages,
    getResultAction,
}) => {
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
                                    <Title
                                        as="h2"
                                        className="crm-element crm-section-title"
                                    >
                                        {group.label}
                                    </Title>
                                ) : (
                                    <Title
                                        as="h3"
                                        className="crm-element crm-subheading"
                                    >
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
                                            <Text
                                                as="p"
                                                className="crm-element crm-text"
                                            >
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
                                                {[
                                                    'Событие',
                                                    'Источник',
                                                    'Время',
                                                    'Действие',
                                                ].map((label) => (
                                                    <span
                                                        className="crm-element crm-content"
                                                        key={label}
                                                    >
                                                        {label}
                                                    </span>
                                                ))}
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
                                                        onClick={() =>
                                                            onOpen(row.id)
                                                        }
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
};
