import { ArrowClockwise, CalendarBlank } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
import { ResultState } from '@/shared/ui/result-state';
import { SkeletonBar, SkeletonTable } from '@/shared/ui/skeleton';
import { PageHeader } from '@/shared/ui/page-header';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { sourceLabel as baseSourceLabel } from '@/features/queue';
import {
  kyivDate,
  statisticsDateLabel,
  type StatisticsSelection,
  type StatisticsPreset,
} from '@/shared/lib/statistics-period';
import type { StatisticsSnapshot } from '@/shared/api/statistics';
import type { Source, Statistics } from '@/shared/api/contracts';
import { useStatisticsCalendar, getStatisticsResultMessage } from '../model';
import styles from './statistics.module.scss';
const labels = [
  'Одобрено вручную',
  'Автоодобрено дублей',
  'Ожидают одобрения',
  'Всего одобрено',
];
const columns = [
  'Вручную',
  'Автоматически / дубли',
  'Ожидают',
  'Всего одобрено',
];
const keys = ['manual', 'automatic', 'pending', 'total'] as const;
/** В таблице статистики строка «all» — это итоговая строка «Общий итог», а не фильтр. */
const sourceLabel = (source: Source | 'all') =>
  source === 'all' ? 'Общий итог' : baseSourceLabel(source);
const duplicates = (n: number) =>
  n % 10 === 1 && n % 100 !== 11
    ? 'дубль'
    : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)
      ? 'дубля'
      : 'дублей';
export interface StatisticsViewProps {
  updating?: boolean;
  state: 'ready' | 'loading' | 'empty' | 'error' | 'offline' | 'unavailable';
  selection: StatisticsSelection;
  snapshot?: StatisticsSnapshot;
  now: string;
  periodLabel: string;
  zoneLabel: string;
  desktopPeriodLabel: string;
  message?: string;
  initialCalendarOpen?: boolean;
  originalLabels?: boolean;
  onSource: (source: Source | 'all') => void;
  onPeriod: (period: StatisticsPreset) => void;
  onRange: (from: string, to: string) => void;
  onRetry: () => void;
}
export function StatisticsView({
  updating = false,
  state,
  selection,
  snapshot,
  now,
  periodLabel,
  zoneLabel,
  desktopPeriodLabel,
  message,
  initialCalendarOpen = false,
  originalLabels = false,
  onSource,
  onPeriod,
  onRange,
  onRetry,
}: StatisticsViewProps) {
  const narrow = useNarrowViewport();
  const {
    open,
    range,
    calendarError,
    calendarPosition,
    triggerRef: trigger,
    areaRef: area,
    close,
    dismissCalendar,
    toggleCalendar,
    setRange,
    setCalendarError,
  } = useStatisticsCalendar({
    initialOpen: initialCalendarOpen,
  });
  const selectedDateLabel = statisticsDateLabel(selection);
  const totals = snapshot?.totals,
    showMetrics =
      state === 'loading' ||
      state === 'ready' ||
      (state === 'empty' && !narrow);
  const rows = snapshot
    ? snapshot.totals.source === 'all'
      ? [...snapshot.rows, snapshot.totals]
      : snapshot.rows
    : [];
  const notes = [
    'Решения администраторов',
    originalLabels ? 'Решения системы' : 'Повторные поднятия за период',
    originalLabels
      ? 'В очереди на проверку'
      : 'Поступили за период и ждут решения',
    (totals?.manual ?? 0) +
      ' вручную + ' +
      (totals?.automatic ?? 0) +
      ' ' +
      duplicates(totals?.automatic ?? 0),
  ];
  const resultMessage = getStatisticsResultMessage(state);
  const calendar = (
    <div
      className={`crm-element crm-layout ${styles.calendarArea}`}
      style={calendarPosition}
      ref={area}
      role="dialog"
      aria-label="Выбор периода"
    >
      <Calendar
        mode="range"
        value={range}
        today={kyivDate(now)}
        maxDate={kyivDate(now)}
        autoFocus={!initialCalendarOpen}
        onChange={(value) => {
          setRange(value);
          setCalendarError(undefined);
        }}
        onInputError={setCalendarError}
        onClose={close}
        actionLabel="Применить период"
        onAction={() => {
          if (!range.from || !range.to) {
            setCalendarError('Выберите начало и конец периода');
            return;
          }
          onRange(range.from, range.to);
          close();
        }}
      />
      {calendarError && (
        <p
          role="alert"
          className={`crm-element crm-text ${styles.calendarError}`}
        >
          {calendarError}
        </p>
      )}
    </div>
  );
  const metrics = (
    <div className={`crm-element crm-layout ${styles.metrics}`}>
      {labels.map((label, i) => (
        <article className="crm-element crm-card" key={label}>
          <h2 className="crm-element crm-section-title">{label}</h2>
          <strong className="crm-element crm-emphasis">
            {state === 'loading' ? (
              <SkeletonBar height={narrow ? 44 : 52} width={92} />
            ) : (
              (totals?.[keys[i]] ?? 0)
            )}
          </strong>
          <p className="crm-element crm-text">
            {state === 'loading' && i === 3 ? (
              <SkeletonBar height={narrow ? 20 : 16} />
            ) : (
              notes[i]
            )}
          </p>
        </article>
      ))}
    </div>
  );
  return (
    <section
      className={`crm-element crm-section ${styles.page}`}
      data-statistics
      aria-busy={updating || undefined}
    >
      <PageHeader
        title="Статистика"
        subtitle="Результаты обработки базы по источникам и периодам"
        className={styles.heading}
      />
      {updating && (
        <span
          className={`crm-element crm-content ${styles.updating}`}
          role="status"
        >
          Обновление…
        </span>
      )}
      <div
        className={`crm-element crm-layout ${styles.sources}`}
        role="group"
        aria-label="Источник статистики"
      >
        {(['all', 'work', 'robotaua'] as const).map((source) => (
          <Button
            key={source}
            variant={
              (selection.source ?? 'all') === source ? 'primary' : 'secondary'
            }
            aria-pressed={(selection.source ?? 'all') === source}
            onClick={() => {
              dismissCalendar();
              onSource(source);
            }}
          >
            {source === 'all' ? 'Все источники' : sourceLabel(source)}
          </Button>
        ))}
      </div>
      <div className={`crm-element crm-layout ${styles.periods}`}>
        <div
          className="crm-element crm-layout"
          role="group"
          aria-label="Период статистики"
        >
          {(['today', '1', '2', '3', '7', '30'] as const).map((period, i) => (
            <Button
              key={period}
              variant={
                !selectedDateLabel && (selection.period ?? 'today') === period
                  ? 'primary'
                  : 'secondary'
              }
              aria-pressed={
                !selectedDateLabel && (selection.period ?? 'today') === period
              }
              onClick={() => {
                dismissCalendar();
                onPeriod(period);
              }}
            >
              {['Сегодня', '1 день', '2 дня', '3 дня', '7 дней', '30 дней'][i]}
            </Button>
          ))}
        </div>
        <button
          ref={trigger}
          className={`crm-element crm-action crm-control ${styles.calendarTrigger}`}
          type="button"
          aria-expanded={open}
          aria-pressed={Boolean(selectedDateLabel)}
          aria-haspopup={selectedDateLabel ? undefined : 'dialog'}
          title={selectedDateLabel ? 'Сбросить выбранный период' : undefined}
          onClick={() => {
            if (selectedDateLabel) {
              dismissCalendar();
              onPeriod('today');
            } else {
              toggleCalendar();
            }
          }}
        >
          <CalendarBlank
            className="crm-element crm-icon"
            size={20}
            aria-hidden="true"
          />
          {selectedDateLabel ?? 'Выбрать дату'}
        </button>
      </div>
      {narrow && (
        <div className={`crm-element crm-layout ${styles.periodNote}`}>
          <p className="crm-element crm-text">{periodLabel}</p>
          <p className="crm-element crm-text">{zoneLabel}</p>
        </div>
      )}
      {open && calendar}
      {showMetrics && metrics}
      {state === 'ready' ? (
        <>
          {narrow ? (
            <>
              <h2
                className={`crm-element crm-section-title ${styles.mobileTitle}`}
              >
                По источникам
              </h2>
              <div className={`crm-element crm-layout ${styles.sourceCards}`}>
                {rows.map((row) => (
                  <SourceCard key={row.source} row={row} />
                ))}
              </div>
            </>
          ) : (
            <div className={`crm-element crm-layout ${styles.table}`}>
              <h2 className="crm-element crm-section-title">По источникам</h2>
              <div className={`crm-element crm-layout ${styles.tableViewport}`}>
                <table className="crm-element crm-table">
                  <colgroup className="crm-element crm-table-columns">
                    {[300, 180, 280, 200, 260].map((w) => (
                      <col
                        className="crm-element crm-table-column"
                        key={w}
                        style={{ width: (w / 1220) * 100 + '%' }}
                      />
                    ))}
                  </colgroup>
                  <thead className="crm-element crm-table-head">
                    <tr className="crm-element crm-table-row">
                      {['Источник', ...columns].map((c) => (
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
                        key={row.source}
                      >
                        <th
                          className="crm-element crm-table-heading"
                          scope="row"
                        >
                          {sourceLabel(row.source)}
                        </th>
                        {keys.map((k) => (
                          <td className="crm-element crm-table-cell" key={k}>
                            {row[k]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="crm-element crm-text">{desktopPeriodLabel}</p>
            </div>
          )}
          <aside className={`crm-element crm-aside ${styles.definition}`}>
            <h3 className="crm-element crm-subheading">
              Общее количество одобренных
            </h3>
            <p className="crm-element crm-text">
              {narrow
                ? 'Ручные решения и автоматические повторы за выбранный период.'
                : 'Показатель включает ручные одобрения и дубли, автоматически одобренные системой.'}
            </p>
          </aside>
        </>
      ) : state === 'loading' ? (
        <>
          <div
            className={`crm-element crm-layout ${(narrow ? styles.sourceCards : styles.table) ?? ''}`}
            aria-busy="true"
            aria-label="Загрузка статистики"
          >
            {narrow ? (
              <>
                <h2
                  className={`crm-element crm-section-title ${styles.mobileTitle}`}
                >
                  По источникам
                </h2>
                {Array.from(
                  {
                    length:
                      !selection.source || selection.source === 'all' ? 3 : 1,
                  },
                  (_, i) => (
                    <article className="crm-element crm-card" key={i}>
                      <SkeletonBar height={28} />
                      <dl className="crm-element crm-definitions">
                        {keys.map((key) => (
                          <div className="crm-element crm-layout" key={key}>
                            <SkeletonBar height={20} />
                            <SkeletonBar width={40} height={20} />
                          </div>
                        ))}
                      </dl>
                    </article>
                  ),
                )}
              </>
            ) : (
              <>
                <h2 className="crm-element crm-section-title">По источникам</h2>
                <div
                  className={`crm-element crm-layout ${styles.tableViewport}`}
                >
                  <SkeletonTable
                    widths={[300, 180, 280, 200, 260]}
                    columns={['Источник', ...columns]}
                    rows={
                      !selection.source || selection.source === 'all' ? 3 : 1
                    }
                  />
                </div>
                <p className="crm-element crm-text">{desktopPeriodLabel}</p>
              </>
            )}
          </div>
          <aside className={`crm-element crm-aside ${styles.definition}`}>
            <h3 className="crm-element crm-subheading">
              Общее количество одобренных
            </h3>
            <p className="crm-element crm-text">
              {narrow
                ? 'Ручные решения и автоматические повторы за выбранный период.'
                : 'Показатель включает ручные одобрения и дубли, автоматически одобренные системой.'}
            </p>
          </aside>
        </>
      ) : (
        <div
          className={`crm-element crm-layout ${(state === 'empty' ? styles.empty : styles.result) ?? ''}`}
        >
          <ResultState
            title={resultMessage.title}
            text={
              message ??
              (narrow ? resultMessage.textNarrow : resultMessage.text)
            }
            actionLabel={
              state === 'empty' && narrow
                ? 'Сбросить период'
                : resultMessage.actionLabel
            }
            actionIcon={
              state === 'empty' || narrow ? undefined : (
                <ArrowClockwise
                  className="crm-element crm-icon"
                  data-refresh-icon
                  size={20}
                />
              )
            }
            onAction={state === 'empty' ? () => onPeriod('today') : onRetry}
          />
        </div>
      )}
    </section>
  );
}
function SourceCard({ row }: { row: Statistics }) {
  return (
    <article className="crm-element crm-card">
      <h2 className="crm-element crm-section-title">
        {sourceLabel(row.source)}
      </h2>
      <dl className="crm-element crm-definitions">
        {keys.map((key, i) => (
          <div className="crm-element crm-layout" key={key}>
            <dt className="crm-element crm-term">{columns[i]}</dt>
            <dd className="crm-element crm-definition">{row[key]}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
