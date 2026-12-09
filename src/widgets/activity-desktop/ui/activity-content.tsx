import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { Link } from 'react-router-dom';
import {
    ArrowClockwiseIcon,
    ArrowLeftIcon,
    ArrowRightIcon,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { ResultState } from '@/shared/ui/result-state';
import styles from './activity.module.scss';
import { ActivityLoading } from './activity-loading';
import type { ActivityDesktopProps } from '../model/view-props';
import type { useActivityView } from '../model/use-activity-view';

interface ActivityContentProps {
    p: ActivityDesktopProps;
    model: ReturnType<typeof useActivityView>;
}

export const ActivityContent: FC<ActivityContentProps> = ({ p, model }) => {
    const { mobile, resultMessage } = model;

    switch (p.state) {
        case 'ready':
            return (
                <>
                    {mobile ? (
                        <>
                            <Title
                                as="h2"
                                className="crm-element crm-section-title"
                            >
                                Журнал операций
                            </Title>
                            <div
                                className={`crm-element crm-layout ${styles.cards}`}
                            >
                                {p.rows.map((r) => (
                                    <article
                                        className="crm-element crm-card"
                                        key={r.id}
                                    >
                                        <Text
                                            as="p"
                                            className={`crm-element crm-text ${styles.time}`}
                                        >
                                            {r.time}
                                        </Text>
                                        <Text
                                            as="p"
                                            className="crm-element crm-text"
                                        >
                                            {r.actor}
                                        </Text>
                                        <Title
                                            as="h3"
                                            className="crm-element crm-subheading"
                                        >
                                            {r.event}
                                        </Title>
                                        <Text
                                            as="p"
                                            className={`crm-element crm-text ${styles.object}`}
                                        >
                                            {r.target ? (
                                                <Link
                                                    className="crm-element crm-link"
                                                    to={r.target}
                                                >
                                                    {r.object}
                                                </Link>
                                            ) : (
                                                r.object
                                            )}
                                        </Text>
                                        {r.requestId && (
                                            <Text
                                                as="p"
                                                className={`crm-element crm-text ${styles.request}`}
                                            >
                                                Request ID: {r.requestId}
                                            </Text>
                                        )}
                                    </article>
                                ))}
                            </div>
                            <Text
                                as="p"
                                className={`crm-element crm-text ${styles.range}`}
                            >
                                {p.rangeLabel}
                            </Text>
                            {p.onPrevious && (
                                <Button
                                    variant="secondary"
                                    onClick={p.onPrevious}
                                >
                                    Предыдущие события
                                </Button>
                            )}
                            {p.onNext && (
                                <Button
                                    variant="secondary"
                                    icon={
                                        <ArrowRightIcon
                                            className="crm-element crm-icon"
                                            size={20}
                                        />
                                    }
                                    iconPosition="end"
                                    onClick={p.onNext}
                                >
                                    Следующие события
                                </Button>
                            )}
                        </>
                    ) : (
                        <div
                            className={`crm-element crm-layout ${styles.panel}`}
                        >
                            <Title
                                as="h2"
                                className="crm-element crm-section-title"
                            >
                                Журнал операций
                            </Title>
                            <div
                                className={`crm-element crm-layout ${styles.tableViewport}`}
                            >
                                <table className="crm-element crm-table">
                                    <colgroup className="crm-element crm-table-columns">
                                        {[230, 230, 280, 480].map((w, i) => (
                                            <col
                                                className="crm-element crm-table-column"
                                                key={i}
                                                style={{
                                                    width:
                                                        (w / 1220) * 100 + '%',
                                                }}
                                            />
                                        ))}
                                    </colgroup>
                                    <thead className="crm-element crm-table-head">
                                        <tr className="crm-element crm-table-row">
                                            {[
                                                'Дата и время',
                                                'Сотрудник',
                                                'Действие',
                                                'Объект / изменение',
                                            ].map((t) => (
                                                <th
                                                    className="crm-element crm-table-heading"
                                                    key={t}
                                                    scope="col"
                                                >
                                                    {t}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="crm-element crm-table-body">
                                        {p.rows.map((r) => (
                                            <tr
                                                className="crm-element crm-table-row"
                                                key={r.id}
                                                title={
                                                    r.requestId
                                                        ? 'Request ID: ' +
                                                          r.requestId
                                                        : undefined
                                                }
                                            >
                                                <th
                                                    className="crm-element crm-table-heading"
                                                    scope="row"
                                                >
                                                    {r.time}
                                                </th>
                                                <td className="crm-element crm-table-cell">
                                                    {r.actor}
                                                </td>
                                                <td className="crm-element crm-table-cell">
                                                    {r.event}
                                                </td>
                                                <td className="crm-element crm-table-cell">
                                                    {r.target ? (
                                                        <Link
                                                            className="crm-element crm-link"
                                                            to={r.target}
                                                        >
                                                            {r.object}
                                                        </Link>
                                                    ) : (
                                                        r.object
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <div
                                className={`crm-element crm-layout ${styles.pagination}`}
                            >
                                <Text as="p" className="crm-element crm-text">
                                    {p.rangeLabel}
                                </Text>
                                {p.onPrevious && (
                                    <Button
                                        variant="secondary"
                                        icon={
                                            <ArrowLeftIcon
                                                className="crm-element crm-icon"
                                                size={20}
                                            />
                                        }
                                        onClick={p.onPrevious}
                                    >
                                        Предыдущие события
                                    </Button>
                                )}
                                {p.onNext && (
                                    <Button
                                        variant="secondary"
                                        icon={
                                            <ArrowRightIcon
                                                className="crm-element crm-icon"
                                                size={20}
                                            />
                                        }
                                        iconPosition="end"
                                        onClick={p.onNext}
                                    >
                                        Следующие события
                                    </Button>
                                )}
                            </div>
                        </div>
                    )}
                    <div
                        className={`crm-element crm-layout ${styles.summaries}`}
                    >
                        <section className="crm-element crm-section">
                            <Title
                                as="h2"
                                className="crm-element crm-section-title"
                            >
                                Дублирование в Telegram
                            </Title>
                            {p.delivery}
                        </section>
                    </div>
                </>
            );
        case 'loading':
            return <ActivityLoading mobile={mobile} />;
        default:
            return (
                <div className={`crm-element crm-layout ${styles.result}`}>
                    <ResultState
                        title={resultMessage.title}
                        text={
                            p.errorText ??
                            (mobile
                                ? resultMessage.textNarrow
                                : resultMessage.text)
                        }
                        actionLabel={resultMessage.actionLabel}
                        actionIcon={
                            !mobile && p.state === 'error' ? (
                                <ArrowClockwiseIcon
                                    className="crm-element crm-icon"
                                    data-refresh-icon
                                    size={20}
                                />
                            ) : undefined
                        }
                        onAction={p.state === 'empty' ? p.onReset : p.onRetry}
                    />
                </div>
            );
    }
};
