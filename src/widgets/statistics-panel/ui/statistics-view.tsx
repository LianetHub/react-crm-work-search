import { Text, Title } from '@/shared/ui/typography';
import { CalendarBlankIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Calendar } from '@/shared/ui/calendar';
import { SkeletonBar } from '@/shared/ui/skeleton';
import { PageHeader } from '@/shared/ui/page-header';
import { kyivDate } from '@/shared/lib/statistics-period';
import styles from './statistics.module.scss';
import { labels, keys, sourceLabel } from '../model/statistics-display';
import type { StatisticsViewProps } from '../model/view-props';
import { useStatisticsView } from '../model/use-statistics-view';
import { StatisticsContent } from './statistics-content';

export type { StatisticsViewProps } from '../model/view-props';

export function StatisticsView(props: StatisticsViewProps) {
    const {
        updating = false,
        state,
        selection,
        now,
        periodLabel,
        zoneLabel,
        initialCalendarOpen = false,
        onSource,
        onPeriod,
        onRange,
    } = props;

    const model = useStatisticsView(props);
    const {
        narrow,
        open,
        range,
        calendarError,
        calendarPosition,
        trigger,
        area,
        close,
        dismissCalendar,
        toggleCalendar,
        setRange,
        setCalendarError,
        selectedDateLabel,
        totals,
        showMetrics,
        notes,
    } = model;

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
                <Text
                    as="p"
                    role="alert"
                    className={`crm-element crm-text ${styles.calendarError}`}
                >
                    {calendarError}
                </Text>
            )}
        </div>
    );

    const metrics = (
        <div className={`crm-element crm-layout ${styles.metrics}`}>
            {labels.map((label, i) => (
                <article className="crm-element crm-card" key={label}>
                    <Title as="h2" className="crm-element crm-section-title">
                        {label}
                    </Title>
                    <Text as="strong" className="crm-element crm-emphasis">
                        {state === 'loading' ? (
                            <SkeletonBar height={narrow ? 44 : 52} width={92} />
                        ) : (
                            (totals?.[keys[i]] ?? 0)
                        )}
                    </Text>
                    <Text as="p" className="crm-element crm-text">
                        {state === 'loading' && i === 3 ? (
                            <SkeletonBar height={narrow ? 20 : 16} />
                        ) : (
                            notes[i]
                        )}
                    </Text>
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
                            (selection.source ?? 'all') === source
                                ? 'primary'
                                : 'secondary'
                        }
                        aria-pressed={(selection.source ?? 'all') === source}
                        onClick={() => {
                            dismissCalendar();
                            onSource(source);
                        }}
                    >
                        {source === 'all'
                            ? 'Все источники'
                            : sourceLabel(source)}
                    </Button>
                ))}
            </div>
            <div className={`crm-element crm-layout ${styles.periods}`}>
                <div
                    className="crm-element crm-layout"
                    role="group"
                    aria-label="Период статистики"
                >
                    {(['today', '1', '2', '3', '7', '30'] as const).map(
                        (period, i) => (
                            <Button
                                key={period}
                                variant={
                                    !selectedDateLabel &&
                                    (selection.period ?? 'today') === period
                                        ? 'primary'
                                        : 'secondary'
                                }
                                aria-pressed={
                                    !selectedDateLabel &&
                                    (selection.period ?? 'today') === period
                                }
                                onClick={() => {
                                    dismissCalendar();
                                    onPeriod(period);
                                }}
                            >
                                {
                                    [
                                        'Сегодня',
                                        '1 день',
                                        '2 дня',
                                        '3 дня',
                                        '7 дней',
                                        '30 дней',
                                    ][i]
                                }
                            </Button>
                        ),
                    )}
                </div>
                <button
                    ref={trigger}
                    className={`crm-element crm-action crm-control ${styles.calendarTrigger}`}
                    type="button"
                    aria-expanded={open}
                    aria-pressed={Boolean(selectedDateLabel)}
                    aria-haspopup={selectedDateLabel ? undefined : 'dialog'}
                    title={
                        selectedDateLabel
                            ? 'Сбросить выбранный период'
                            : undefined
                    }
                    onClick={() => {
                        if (selectedDateLabel) {
                            dismissCalendar();
                            onPeriod('today');
                        } else {
                            toggleCalendar();
                        }
                    }}
                >
                    <CalendarBlankIcon
                        className="crm-element crm-icon"
                        size={20}
                        aria-hidden="true"
                    />
                    {selectedDateLabel ?? 'Выбрать дату'}
                </button>
            </div>
            {narrow && (
                <div className={`crm-element crm-layout ${styles.periodNote}`}>
                    <Text as="p" className="crm-element crm-text">
                        {periodLabel}
                    </Text>
                    <Text as="p" className="crm-element crm-text">
                        {zoneLabel}
                    </Text>
                </div>
            )}
            {open && calendar}
            {showMetrics && metrics}
            {<StatisticsContent {...props} {...model} />}
        </section>
    );
}
