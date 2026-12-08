import { Text, Title } from '@/shared/ui/typography';
import { Link } from 'react-router-dom';
import { ArrowClockwiseIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { Button } from '@/shared/ui/button';
import { Chip } from '@/shared/ui/chip';
import { Metric } from '@/shared/ui/metric';
import { ResultState } from '@/shared/ui/result-state';
import { SkeletonBar, SkeletonTable } from '@/shared/ui/skeleton';
import { Pagination } from '@/shared/ui/pagination';
import { PageHeader } from '@/shared/ui/page-header';
import type { QueueSummary } from '@/shared/api/contracts';
import type { QueueLocation } from '@/features/queue';
import { QUEUE_PAGE_SIZES, queueUrl, sourceLabel } from '@/features/queue';
import {
  getQueueResultMessage,
  QUEUE_TABLE_WIDTHS,
  QUEUE_TABLE_COLUMNS,
} from '../model';
import type { QueueViewState, QueueRow } from '../model';
import styles from './queue.module.scss';

interface Props {
  state: QueueViewState;
  location: QueueLocation;
  rows: QueueRow[];
  count: number;
  pageCount: number;
  summary?: QueueSummary;
  onChange: (location: QueueLocation) => void;
  onOpen: (id: number) => void;
  onAdd: () => void;
  onClear: () => void;
  onRetry: () => void;
}

export function QueueView({
  state,
  location,
  rows,
  count,
  pageCount,
  summary,
  onChange,
  onOpen,
  onAdd,
  onClear,
  onRetry,
}: Props) {
  const narrow = useNarrowViewport();
  const skipped = location.status === 'skipped';

  const change = (patch: Partial<QueueLocation>) =>
    onChange({ ...location, page: 1, ...patch });

  const resultMessage = getQueueResultMessage(state, skipped);

  const footer = (
    <div className={`crm-element crm-layout ${styles.footer}`}>
      <Text as="p" className="crm-element crm-text">
        {(location.page - 1) * location.pageSize + 1}–
        {(location.page - 1) * location.pageSize + rows.length} из {count}{' '}
        {skipped ? 'пропущенных' : 'резюме'}
      </Text>
      <div className={`crm-element crm-layout ${styles.pagination}`}>
        <Pagination
          page={location.page}
          pageSize={location.pageSize}
          pageSizes={QUEUE_PAGE_SIZES}
          pageCount={pageCount}
          onPageChange={(page) => change({ page })}
          onPageSizeChange={(pageSize) => change({ pageSize })}
        />
      </div>
      <Button
        className={styles.add}
        variant="primary"
        icon={<PlusIcon className="crm-element crm-icon" size={20} />}
        onClick={onAdd}
      >
        Добавить по ссылке
      </Button>
      {!skipped && (
        <Button
          className={styles.clear}
          variant="dangerSoft"
          icon={<TrashIcon className="crm-element crm-icon" size={20} />}
          onClick={onClear}
        >
          Очистить выгрузку
        </Button>
      )}
    </div>
  );
  return (
    <section className={`crm-element crm-section ${styles.page}`} data-queue>
      <PageHeader
        title="Обработка резюме"
        subtitle="Проверяйте новые резюме и пополняйте клиентскую базу"
        className={styles.heading}
      />
      {(state === 'loading' || summary) && (
        <div className={`crm-element crm-layout ${styles.summary}`}>
          {(state === 'loading' || summary?.pending !== undefined) && (
            <Metric
              label="Ожидают проверки"
              value={
                summary?.pending !== undefined ? (
                  String(summary.pending)
                ) : (
                  <SkeletonBar width={92} height={52} />
                )
              }
              note={
                location.source === 'all'
                  ? 'Резюме из двух источников'
                  : 'Резюме из ' + sourceLabel(location.source)
              }
            />
          )}
          {(state === 'loading' || summary?.approvedToday !== undefined) && (
            <Metric
              label="Одобрено сегодня"
              value={
                summary?.approvedToday !== undefined ? (
                  String(summary.approvedToday)
                ) : (
                  <SkeletonBar width={92} height={52} />
                )
              }
              note="Ручные одобрения и повторные поднятия"
            />
          )}
          {summary?.skipped !== undefined && (
            <Metric
              label="Пропущено"
              value={String(summary.skipped)}
              note="Можно вернуться к обработке"
            />
          )}
        </div>
      )}
      <div className={`crm-element crm-layout ${styles.filters}`}>
        <div
          className="crm-element crm-layout"
          role="group"
          aria-label="Источник"
        >
          <Text as="p" className="crm-element crm-text">
            Источник
          </Text>
          <div className={`crm-element crm-layout ${styles.buttons}`}>
            {(['all', 'work', 'robotaua'] as const).map((source) => (
              <Button
                key={source}
                variant={location.source === source ? 'primary' : 'secondary'}
                aria-pressed={location.source === source}
                onClick={() => change({ source })}
              >
                {sourceLabel(source)}
              </Button>
            ))}
          </div>
        </div>
        <div
          className="crm-element crm-layout"
          role="group"
          aria-label="Статус"
        >
          <Text as="p" className="crm-element crm-text">
            Статус
          </Text>
          <div className={`crm-element crm-layout ${styles.buttons}`}>
            <Chip
              appearance="filter"
              label="Ожидают"
              count={summary?.pending}
              isSelected={!skipped}
              onClick={() => change({ status: 'pending' })}
            />
            <Chip
              appearance="filter"
              label="Пропущены"
              count={summary?.skipped}
              isSelected={skipped}
              onClick={() => change({ status: 'skipped' })}
            />
          </div>
        </div>
      </div>
      {state === 'loading' ? (
        <>
          <div
            className={`crm-element crm-layout ${styles.tableCard}`}
            aria-busy="true"
            aria-label="Загрузка очереди"
          >
            <Title as="h2" className="crm-element crm-section-title">
              {skipped ? 'Пропущенные резюме' : 'Очередь на обработку'}
            </Title>
            <div className={`crm-element crm-layout ${styles.tableViewport}`}>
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
      ) : state !== 'ready' ? (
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
          onAction={onRetry}
        />
      ) : (
        <>
          <div className={`crm-element crm-layout ${styles.tableCard}`}>
            <Title as="h2" className="crm-element crm-section-title">
              {skipped ? 'Пропущенные резюме' : 'Очередь на обработку'}
            </Title>
            <div className={`crm-element crm-layout ${styles.tableViewport}`}>
              <table className="crm-element crm-table">
                <colgroup className="crm-element crm-table-columns">
                  {QUEUE_TABLE_WIDTHS.map((w, i) => (
                    <col
                      className="crm-element crm-table-column"
                      key={i}
                      style={{ width: (w / 1220) * 100 + '%' }}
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
                          !(event.target instanceof Element) ||
                          !event.target.closest('a')
                        ) {
                          onOpen(c.id);
                        }
                      }}
                    >
                      <th className="crm-element crm-table-heading" scope="row">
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
                      <td className="crm-element crm-table-cell">{meta}</td>
                      <td className="crm-element crm-table-cell">{arrival}</td>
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
                <Title as="h2" className="crm-element crm-section-title">
                  {c.fullName || 'Имя не указано'}
                </Title>
                <Text as="p" className="crm-element crm-text">
                  {c.jobTitle || 'Должность не указана'}
                </Text>
                <Text as="small" className="crm-element crm-metadata">
                  {sourceLabel(c.source)} · {meta}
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
      )}
    </section>
  );
}
