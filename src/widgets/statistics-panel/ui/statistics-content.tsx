import type { StatisticsMetrics } from '@/shared/api/contracts';
import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { ResultState } from '@/shared/ui/result-state';
import { SkeletonBar, SkeletonTable } from '@/shared/ui/skeleton';
import styles from './statistics.module.scss';
import {
    columns,
    keys,
    sourceLabel,
    cityBreakdown,
} from '../model/statistics-display';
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
    sources,
    resultMessage,
}) => {
    switch (state) {
        case 'ready':
            return (
                <>
                    <StatisticsTable
                        title="По источникам"
                        column="Источник"
                        rows={rows.map((row) => ({
                            key: row.source,
                            label: sourceLabel(row.source),
                            metrics: row,
                        }))}
                        narrow={narrow}
                        caption={desktopPeriodLabel}
                    />
                    {sources.map((row) => {
                        const breakdown = cityBreakdown(row);
                        return (
                            <StatisticsTable
                                key={row.source}
                                title={'По городам ' + sourceLabel(row.source)}
                                column="Город поиска"
                                rows={breakdown.rows}
                                narrow={narrow}
                                conflict={breakdown.conflict}
                                coverage={breakdown.coverage}
                            />
                        );
                    })}
                    <aside
                        className={`crm-element crm-aside ${styles.definition}`}
                    >
                        <Title as="h3" className="crm-element crm-subheading">
                            Как считаются показатели
                        </Title>
                        <Text as="p" className="crm-element crm-text">
                            Ручные и автоматические одобрения учитываются по
                            дате одобрения. Дубли определяются по одинаковому ID
                            резюме на одном сайте. Итоги включают отключённые
                            города и записи без города поиска. Строка «Вне
                            разбивки по городам» показывает разницу между итогом
                            источника и суммой по городам.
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
                                        widths={[
                                            230, 130, 200, 180, 200, 140, 140,
                                        ]}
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
                            Как считаются показатели
                        </Title>
                        <Text as="p" className="crm-element crm-text">
                            Ручные и автоматические одобрения учитываются по
                            дате одобрения. Дубли определяются по одинаковому ID
                            резюме на одном сайте. Итоги включают отключённые
                            города и записи без города поиска. Строка «Вне
                            разбивки по городам» показывает разницу между итогом
                            источника и суммой по городам.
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

interface StatisticsTableProps {
    title: string;
    column: string;
    caption?: string;
    conflict?: boolean;
    coverage?: string;
    narrow: boolean;
    rows: { key: string; label: string; metrics: StatisticsMetrics }[];
}
const StatisticsTable: FC<StatisticsTableProps> = ({
    title,
    column,
    rows,
    narrow,
    caption,
    conflict,
    coverage,
}) => (
    <section
        className={narrow ? styles.sourceCards : styles.table}
        aria-label={title}
    >
        <Title
            as="h2"
            className={
                narrow ? styles.mobileTitle : 'crm-element crm-section-title'
            }
        >
            {title}
        </Title>
        {coverage && (
            <Text as="p" className="crm-element crm-text">
                {coverage}
            </Text>
        )}
        {conflict && (
            <Text as="p" role="alert">
                Сумма по городам превышает итог источника. Проверьте данные
                отчёта.
            </Text>
        )}
        {!rows.length && <Text as="p">Нет активных городов</Text>}
        {narrow &&
            rows.map((row) => (
                <SourceCard key={row.key} label={row.label} row={row.metrics} />
            ))}
        {!narrow && rows.length > 0 && (
            <div className={styles.tableViewport}>
                <table className="crm-element crm-table" aria-label={title}>
                    <thead className="crm-element crm-table-head">
                        <tr className="crm-element crm-table-row">
                            {[column, ...columns].map((c) => (
                                <th
                                    className="crm-element crm-table-heading"
                                    key={c}
                                    scope="col"
                                >
                                    {c}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="crm-element crm-table-body">
                        {rows.map((row) => (
                            <tr
                                className="crm-element crm-table-row"
                                key={row.key}
                            >
                                <th
                                    className="crm-element crm-table-heading"
                                    scope="row"
                                >
                                    {row.label}
                                </th>
                                {keys.map((k) => (
                                    <td
                                        className="crm-element crm-table-cell"
                                        key={k}
                                    >
                                        {row.metrics[k]}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        )}
        {caption && !narrow && (
            <Text as="p" className="crm-element crm-text">
                {caption}
            </Text>
        )}
    </section>
);
