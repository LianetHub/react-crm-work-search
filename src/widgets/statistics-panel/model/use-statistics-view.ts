import { useNarrowViewport } from '@/shared/lib/hooks';
import { statisticsDateLabel } from '@/shared/lib/statistics-period';
import { useStatisticsCalendar, getStatisticsResultMessage } from '../model';
import { bumps } from '../model/statistics-display';
import type { StatisticsViewProps } from '../model/view-props';

export function useStatisticsView({
    state,
    selection,
    snapshot,
    initialCalendarOpen = false,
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

    const totals = snapshot?.totals;
    const showMetrics =
        state === 'loading' ||
        state === 'ready' ||
        (state === 'empty' && !narrow);

    function getRows() {
        if (snapshot) {
            if (snapshot.totals.source === 'all') {
                return [...snapshot.rows, snapshot.totals];
            }

            return snapshot.rows;
        }

        return [];
    }

    const rows = getRows();

    const notes = [
        'Включая добавленные вручную резюме',
        'Каждое повторное поднятие за период',
        'Созданы за период, включая корзину',
        (totals?.manual ?? 0) +
            ' вручную + ' +
            (totals?.automatic ?? 0) +
            ' ' +
            bumps(totals?.automatic ?? 0),
    ];

    const resultMessage = getStatisticsResultMessage(state);

    return {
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
        rows,
        notes,
        resultMessage,
    };
}
