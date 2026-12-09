import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { ResultState } from '@/shared/ui/result-state';
import { SkeletonBar, SkeletonTable } from '@/shared/ui/skeleton';
import styles from './statistics.module.scss';
import { columns, keys, sourceLabel } from '../model/statistics-display';
import type { StatisticsViewProps } from '../model/view-props';
import { SourceCard } from './source-card';
import type { useStatisticsView } from '../model/use-statistics-view';

type StatisticsContentProps = Pick<
    StatisticsViewProps,
    | 'state'
    | 'selection'
    | 'desktopPeriodLabel'
    | 'message'
    | 'onPeriod'
    | 'onRetry'
> &
    ReturnType<typeof useStatisticsView>;

export const StatisticsContent: FC<StatisticsContentProps> = ({
    state,
    selection,
    desktopPeriodLabel,
    message,
    onPeriod,
    onRetry,
    narrow,
    rows,
    resultMessage,
}) => {
    switch (state) {
        case 'ready':
            return (
                <>
                    {narrow ? (
                        <>
                            <Title
                                as="h2"
                                className={`crm-element crm-section-title ${styles.mobileTitle}`}
                            >
                                По источникам
                            </Title>
                            <div
                                className={`crm-element crm-layout ${styles.sourceCards}`}
                            >
                                {rows.map((row) => (
                                    <SourceCard key={row.source} row={row} />
                                ))}
                            </div>
                        </>
                    ) : (
                        <div
                            className={`crm-element crm-layout ${styles.table}`}
                        >
                            <Title
                                as="h2"
                                className="crm-element crm-section-title"
                            >
                                По источникам
                            </Title>
                            <div
                                className={`crm-element crm-layout ${styles.tableViewport}`}
                            >
                                <table className="crm-element crm-table">
                                    <colgroup className="crm-element crm-table-columns">
                                        {[300, 180, 280, 200, 260].map((w) => (
                                            <col
                                                className="crm-element crm-table-column"
                                                key={w}
                                                style={{
                                                    width:
                                                        (w / 1220) * 100 + '%',
                                                }}
                                            />
                                        ))}
                                    </colgroup>
                                    <thead className="crm-element crm-table-head">
                                        <tr className="crm-element crm-table-row">
                                            {['Источник', ...columns].map(
                                                (c) => (
                                                    <th
                                                        className="crm-element crm-table-heading"
                                                        key={c}
                                                        scope="col"
                                                    >
                                                        {c}
                                                    </th>
                                                ),
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody className="crm-element crm-table-body">
                                        {rows.map((row) => (
                                            <tr
                                                className="crm-element crm-table-row"
                                                key={row.source}
                                            >
                                                <th
                                                    className="crm-element crm-table-heading"
                                                    scope="row"
                                                >
                                                    {sourceLabel(row.source)}
                                                </th>
                                                {keys.map((k) => (
                                                    <td
                                                        className="crm-element crm-table-cell"
                                                        key={k}
                                                    >
                                                        {row[k]}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <Text as="p" className="crm-element crm-text">
                                {desktopPeriodLabel}
                            </Text>
                        </div>
                    )}
                    <aside
                        className={`crm-element crm-aside ${styles.definition}`}
                    >
                        <Title as="h3" className="crm-element crm-subheading">
                            Общее количество одобренных
                        </Title>
                        <Text as="p" className="crm-element crm-text">
                            Ручные одобрения и повторные поднятия за выбранный
                            период. Одно резюме может учитываться несколько раз.
                        </Text>
                    </aside>
                </>
            );
        case 'loading':
            return (
                <>
                    <div
                        className={`crm-element crm-layout ${(narrow ? styles.sourceCards : styles.table) ?? ''}`}
                        aria-busy="true"
                        aria-label="Загрузка статистики"
                    >
                        {narrow ? (
                            <>
                                <Title
                                    as="h2"
                                    className={`crm-element crm-section-title ${styles.mobileTitle}`}
                                >
                                    По источникам
                                </Title>
                                {Array.from(
                                    {
                                        length:
                                            !selection.source ||
                                            selection.source === 'all'
                                                ? 3
                                                : 1,
                                    },
                                    (_, i) => (
                                        <article
                                            className="crm-element crm-card"
                                            key={i}
                                        >
                                            <SkeletonBar height={28} />
                                            <dl className="crm-element crm-definitions">
                                                {keys.map((key) => (
                                                    <div
                                                        className="crm-element crm-layout"
                                                        key={key}
                                                    >
                                                        <SkeletonBar
                                                            height={20}
                                                        />
                                                        <SkeletonBar
                                                            width={40}
                                                            height={20}
                                                        />
                                                    </div>
                                                ))}
                                            </dl>
                                        </article>
                                    ),
                                )}
                            </>
                        ) : (
                            <>
                                <Title
                                    as="h2"
                                    className="crm-element crm-section-title"
                                >
                                    По источникам
                                </Title>
                                <div
                                    className={`crm-element crm-layout ${styles.tableViewport}`}
                                >
                                    <SkeletonTable
                                        widths={[300, 180, 280, 200, 260]}
                                        columns={['Источник', ...columns]}
                                        rows={
                                            !selection.source ||
                                            selection.source === 'all'
                                                ? 3
                                                : 1
                                        }
                                    />
                                </div>
                                <Text as="p" className="crm-element crm-text">
                                    {desktopPeriodLabel}
                                </Text>
                            </>
                        )}
                    </div>
                    <aside
                        className={`crm-element crm-aside ${styles.definition}`}
                    >
                        <Title as="h3" className="crm-element crm-subheading">
                            Общее количество одобренных
                        </Title>
                        <Text as="p" className="crm-element crm-text">
                            Ручные одобрения и повторные поднятия за выбранный
                            период. Одно резюме может учитываться несколько раз.
                        </Text>
                    </aside>
                </>
            );
        default:
            return (
                <div
                    className={`crm-element crm-layout ${(state === 'empty' ? styles.empty : styles.result) ?? ''}`}
                >
                    <ResultState
                        title={resultMessage.title}
                        text={
                            message ??
                            (narrow
                                ? resultMessage.textNarrow
                                : resultMessage.text)
                        }
                        actionLabel={
                            state === 'empty' && narrow
                                ? 'Сбросить период'
                                : resultMessage.actionLabel
                        }
                        actionIcon={
                            state === 'empty' || narrow ? undefined : (
                                <ArrowClockwiseIcon
                                    className="crm-element crm-icon"
                                    data-refresh-icon
                                    size={20}
                                />
                            )
                        }
                        onAction={
                            state === 'empty'
                                ? () => onPeriod('today')
                                : onRetry
                        }
                    />
                </div>
            );
    }
};
