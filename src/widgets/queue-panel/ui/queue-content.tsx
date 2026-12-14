import type { FC, ReactNode } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { Link } from 'react-router-dom';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { ResultState } from '@/shared/ui/result-state';
import { SkeletonBar, SkeletonTable } from '@/shared/ui/skeleton';
import { queueUrl, sourceLabel } from '@/features/queue';
import { QUEUE_TABLE_WIDTHS, QUEUE_TABLE_COLUMNS } from '../model';
import styles from './queue.module.scss';
import type { QueueViewProps } from '../model/view-props';
import type { useQueueView } from '../model/use-queue-view';

type QueueContentProps = Pick<
    QueueViewProps,
    'state' | 'location' | 'rows' | 'onOpen'
> &
    ReturnType<typeof useQueueView> & { footer: ReactNode };

export const QueueContent: FC<QueueContentProps> = ({
    state,
    location,
    rows,
    onOpen,
    onResultAction,
    narrow,
    resultMessage,
    footer,
}) => {
    const heading =
        location.status === 'pending'
            ? 'Очередь на обработку'
            : {
                  accepted: 'Одобренные резюме',
                  trash: 'Корзина',
                  skipped: 'Пропущенные резюме',
              }[location.status];
    if (state === 'loading') {
        return (
            <>
                <div
                    className={`crm-element crm-layout ${styles.tableCard}`}
                    aria-busy="true"
                    aria-label="Загрузка очереди"
                >
                    <Title as="h2" className="crm-element crm-section-title">
                        {heading}
                    </Title>
                    <div
                        className={`crm-element crm-layout ${styles.tableViewport}`}
                    >
                        <SkeletonTable
                            rows={location.pageSize}
                            widths={QUEUE_TABLE_WIDTHS}
                            columns={QUEUE_TABLE_COLUMNS}
                        />
                    </div>
                    <div className={`crm-element crm-layout ${styles.footer}`}>
                        <SkeletonBar width={152} height={20} />
                        <SkeletonBar width={160} height={44} />
                        <SkeletonBar width={232} height={44} />
                    </div>
                </div>
                <div
                    className={`crm-element crm-layout ${styles.mobileCards}`}
                    aria-busy="true"
                    aria-label="Загрузка очереди"
                >
                    {Array.from({ length: location.pageSize }, (_, i) => (
                        <article className="crm-element crm-card" key={i}>
                            <SkeletonBar height={28} />
                            <SkeletonBar height={20} />
                            <SkeletonBar height={16} />
                            <SkeletonBar height={16} />
                        </article>
                    ))}
                </div>
            </>
        );
    }
    if (state !== 'ready') {
        return (
            <ResultState
                title={resultMessage.title}
                text={resultMessage.text}
                actionLabel={
                    state === 'offline' && !narrow
                        ? 'Повторить загрузку'
                        : resultMessage.actionLabel
                }
                actionIcon={
                    narrow ? undefined : (
                        <ArrowClockwiseIcon
                            className="crm-element crm-icon"
                            data-refresh-icon
                            size={20}
                        />
                    )
                }
                onAction={onResultAction}
            />
        );
    }

    return (
        <>
            <div className={`crm-element crm-layout ${styles.tableCard}`}>
                <Title as="h2" className="crm-element crm-section-title">
                    {heading}
                </Title>
                <div
                    className={`crm-element crm-layout ${styles.tableViewport}`}
                >
                    <table className="crm-element crm-table">
                        <colgroup className="crm-element crm-table-columns">
                            {QUEUE_TABLE_WIDTHS.map((w, i) => (
                                <col
                                    className="crm-element crm-table-column"
                                    key={i}
                                    style={{
                                        width: (w / 1220) * 100 + '%',
                                    }}
                                />
                            ))}
                        </colgroup>
                        <thead className="crm-element crm-table-head">
                            <tr className="crm-element crm-table-row">
                                {QUEUE_TABLE_COLUMNS.map((label) => (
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
                            {rows.map(({ candidate: c, arrival, meta }) => (
                                <tr
                                    className={`crm-element crm-table-row ${styles.resumeRow}`}
                                    key={c.id}
                                    data-queue-row={c.id}
                                    onClick={(event) => {
                                        if (
                                            !(
                                                event.target instanceof Element
                                            ) ||
                                            !event.target.closest('a')
                                        ) {
                                            onOpen(c.id);
                                        }
                                    }}
                                >
                                    <th
                                        className="crm-element crm-table-heading"
                                        scope="row"
                                    >
                                        <Link
                                            className={`crm-element crm-link ${styles.resumeLink}`}
                                            to={queueUrl(location, c.id)}
                                        >
                                            {c.fullName || 'Имя не указано'}
                                        </Link>
                                        {c.jobTitle && (
                                            <>
                                                <br className="crm-element crm-line-break" />
                                                {c.jobTitle}
                                            </>
                                        )}
                                    </th>
                                    <td className="crm-element crm-table-cell">
                                        {meta}
                                    </td>
                                    <td className="crm-element crm-table-cell">
                                        {arrival}
                                    </td>
                                    <td className="crm-element crm-table-cell">
                                        {sourceLabel(c.source)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {footer}
            </div>
            <div className={`crm-element crm-layout ${styles.mobileCards}`}>
                {rows.map(({ candidate: c, arrival, meta }) => (
                    <Link
                        className={`crm-element crm-card ${styles.resumeLink}`}
                        key={c.id}
                        data-queue-mobile-row={c.id}
                        to={queueUrl(location, c.id)}
                    >
                        <Title
                            as="h2"
                            className="crm-element crm-section-title"
                        >
                            {c.fullName || 'Имя не указано'}
                        </Title>
                        <Text as="p" className="crm-element crm-text">
                            {c.jobTitle || 'Должность не указана'}
                        </Text>
                        <Text as="small" className="crm-element crm-metadata">
                            {sourceLabel(c.source)}, {meta}
                        </Text>
                        <Text as="small" className="crm-element crm-metadata">
                            {arrival}
                        </Text>
                    </Link>
                ))}
            </div>
            <div className={`crm-element crm-layout ${styles.mobileFooter}`}>
                {footer}
            </div>
        </>
    );
};
