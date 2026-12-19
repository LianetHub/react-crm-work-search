import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import {
    useParserReport,
    type ErrorBreakdown,
} from '../model/use-parser-report';
import { sources, breakdown, groupName } from '../model/parser-display';
import { ParserFilters } from './parser-filters';
import { ParserState } from './parser-state';
import styles from './parsers.module.scss';

interface ErrorRowsProps {
    items: ErrorBreakdown[];
    kind: 'city' | 'account';
}

const ErrorRows: FC<ErrorRowsProps> = ({ items, kind }) => {
    if (!items.length) {
        return null;
    }
    return (
        <div className={styles.form}>
            <Title as="h4" className={styles.name}>
                {kind === 'city' ? 'Города' : 'Аккаунты'}
            </Title>
            {items.map((item) => (
                <div
                    className={styles.row}
                    key={JSON.stringify([item.id, item.name])}
                >
                    <div className={styles.stack}>
                        <Text>{groupName(item, kind)}</Text>
                        {(item.byParserType || item.byCategory) && (
                            <Text className={styles.note}>
                                {breakdown(item)}
                            </Text>
                        )}
                    </div>
                    <Text as="strong">{item.count}</Text>
                </div>
            ))}
        </div>
    );
};

export const ParserReport: FC = () => {
    const model = useParserReport();
    const { processing, summary } = model;

    return (
        <>
            <ParserFilters model={model} />
            <div className={styles.header}>
                <Title className={styles.title} aria-live="polite">
                    {model.busy ? 'Обновляем данные…' : model.period}
                </Title>
            </div>
            <div className={styles.columns} aria-busy={model.busy}>
                <section className={`crm-element crm-card ${styles.panel}`}>
                    <Title className={styles.name}>
                        Среднее время заполнения
                    </Title>
                    <ParserState {...processing} />
                    {processing.data && (
                        <>
                            <Text as="strong" className={styles.value}>
                                {model.average}
                            </Text>
                            <Text className={styles.note}>
                                Заполнено резюме за период —{' '}
                                {processing.data.resumeCount}
                            </Text>
                        </>
                    )}
                </section>
                <section className={`crm-element crm-card ${styles.panel}`}>
                    <Title className={styles.name}>Ошибки парсеров</Title>
                    <ParserState {...summary} />
                    {summary.data && (
                        <>
                            <Text as="strong" className={styles.value}>
                                {summary.data.count}
                            </Text>
                            {summary.data.count > 0 && (
                                <Text>{breakdown(summary.data)}</Text>
                            )}
                        </>
                    )}
                    <Text className={styles.note}>
                        Учитываются повторы. История доступна за семь полных
                        дней и текущий день по UTC.
                    </Text>
                </section>
            </div>
            <div className={styles.columns}>
                {summary.data?.sources.map((row) => (
                    <article
                        key={row.source}
                        className={`crm-element crm-card ${styles.panel}`}
                    >
                        <Title as="h3" className={styles.title}>
                            {sources[row.source]} · {row.count}
                        </Title>
                        <Text className={styles.note}>{breakdown(row)}</Text>
                        <ErrorRows items={row.cities} kind="city" />
                        <ErrorRows items={row.accounts} kind="account" />
                    </article>
                ))}
            </div>
        </>
    );
};
