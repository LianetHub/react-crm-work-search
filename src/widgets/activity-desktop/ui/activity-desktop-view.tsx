import { Text, Title } from '@/shared/ui/typography';
import { Link } from 'react-router-dom';
import { useNarrowViewport } from '@/shared/lib/hooks';
import type { ReactNode } from 'react';
import {
  ArrowClockwiseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarBlankIcon,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { SkeletonBar, SkeletonTable } from '@/shared/ui/skeleton';
import { ResultState } from '@/shared/ui/result-state';
import { PageHeader } from '@/shared/ui/page-header';
import { getActivityResultMessage } from '../model';
import type { ActivityViewState } from '../model';
import styles from './activity.module.scss';

// Presentation data only. Server mapping and product rules belong to the controller.
export interface ActivityRowView {
  id: number;
  time: string;
  actor: string;
  event: string;
  object: string;
  requestId: string;
  target?: string;
}
export type { ActivityViewState };
export interface ActivityDesktopProps {
  state: ActivityViewState;
  errorText?: string;
  periodLabel?: string;
  periodButtonLabel?: string;
  rows: ActivityRowView[];
  rangeLabel: string;
  eventLabel: string;
  today: boolean;
  delivery: ReactNode;
  onEvent: () => void;
  onToday: () => void;
  onPeriod: () => void;
  onReset: () => void;
  onRetry: () => void;
  onPrevious?: () => void;
  onNext?: () => void;
  popover?: ReactNode;
  message?: ReactNode;
}
export function ActivityDesktopView(p: ActivityDesktopProps) {
  const mobile = useNarrowViewport();
  const resultMessage = getActivityResultMessage(p.state);
  function renderActivityContent() {
    switch (p.state) {
      case 'ready':
        return (
          <>
            {mobile ? (
              <>
                <Title as="h2" className="crm-element crm-section-title">
                  Журнал операций
                </Title>
                <div className={`crm-element crm-layout ${styles.cards}`}>
                  {p.rows.map((r) => (
                    <article className="crm-element crm-card" key={r.id}>
                      <Text
                        as="p"
                        className={`crm-element crm-text ${styles.time}`}
                      >
                        {r.time}
                      </Text>
                      <Text as="p" className="crm-element crm-text">
                        {r.actor}
                      </Text>
                      <Title as="h3" className="crm-element crm-subheading">
                        {r.event}
                      </Title>
                      <Text
                        as="p"
                        className={`crm-element crm-text ${styles.object}`}
                      >
                        {r.target ? (
                          <Link className="crm-element crm-link" to={r.target}>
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
                <Text as="p" className={`crm-element crm-text ${styles.range}`}>
                  {p.rangeLabel}
                </Text>
                {p.onPrevious && (
                  <Button variant="secondary" onClick={p.onPrevious}>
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
              <div className={`crm-element crm-layout ${styles.panel}`}>
                <Title as="h2" className="crm-element crm-section-title">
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
                          style={{ width: (w / 1220) * 100 + '%' }}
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
                              ? 'Request ID: ' + r.requestId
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
                <div className={`crm-element crm-layout ${styles.pagination}`}>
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
            <div className={`crm-element crm-layout ${styles.summaries}`}>
              <section className="crm-element crm-section">
                <Title as="h2" className="crm-element crm-section-title">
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
                (mobile ? resultMessage.textNarrow : resultMessage.text)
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
  }

  return (
    <section className={`crm-element crm-section ${styles.page}`} data-activity>
      <PageHeader
        title="История действий"
        subtitle="Кто, когда и как изменял базу резюме и настройки"
        className={styles.heading}
      />
      <div className={`crm-element crm-layout ${styles.filters}`}>
        <Button variant="secondary" onClick={p.onEvent} aria-haspopup="listbox">
          {p.eventLabel}
        </Button>
        <Button
          variant={p.today ? 'primary' : 'secondary'}
          aria-haspopup="dialog"
          onClick={p.onToday}
        >
          {p.periodButtonLabel ?? 'Сегодня'}
        </Button>
        <Button
          variant="secondary"
          icon={
            <CalendarBlankIcon className="crm-element crm-icon" size={20} />
          }
          onClick={p.onPeriod}
          aria-haspopup="dialog"
        >
          Выбрать период
        </Button>
      </div>
      {mobile && (
        <Text as="p" className={`crm-element crm-text ${styles.periodLabel}`}>
          {p.periodLabel ?? 'Сегодня · Europe/Kyiv'}
        </Text>
      )}
      {p.popover}
      {renderActivityContent()}
      {p.message}
    </section>
  );
}

function ActivityLoading({ mobile }: { mobile: boolean }) {
  return (
    <>
      {mobile ? (
        <>
          <Title as="h2" className="crm-element crm-section-title">
            Журнал операций
          </Title>
          <div
            className={`crm-element crm-layout ${styles.cards}`}
            aria-busy="true"
            aria-label="Загрузка журнала"
          >
            {Array.from({ length: 6 }, (_, i) => (
              <article className="crm-element crm-card" key={i}>
                <SkeletonBar height={20} />
                <SkeletonBar height={20} />
                <SkeletonBar height={24} />
                <SkeletonBar height={40} />
                <SkeletonBar height={16} />
              </article>
            ))}
          </div>
          <SkeletonBar height={20} />
          <SkeletonBar width="100%" height={44} />
        </>
      ) : (
        <div
          className={`crm-element crm-layout ${styles.panel}`}
          aria-busy="true"
          aria-label="Загрузка журнала"
        >
          <Title as="h2" className="crm-element crm-section-title">
            Журнал операций
          </Title>
          <div className={`crm-element crm-layout ${styles.tableViewport}`}>
            <SkeletonTable
              widths={[230, 230, 280, 480]}
              columns={[
                'Дата и время',
                'Сотрудник',
                'Действие',
                'Объект / изменение',
              ]}
              rows={6}
            />
          </div>
          <div className={`crm-element crm-layout ${styles.pagination}`}>
            <SkeletonBar width={172} height={20} />
            <SkeletonBar width={252} height={44} />
          </div>
        </div>
      )}
    </>
  );
}
