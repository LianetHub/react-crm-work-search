import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/hooks';
import { loadStatistics } from '@/shared/api/statistics';
import {
    STATISTICS_ZONE,
    kyivDate,
    statisticsLocation,
    statisticsDateLabel,
    statisticsPeriod,
    statisticsUrl,
} from '@/shared/lib/statistics-period';
import type { StatisticsViewProps } from '@/widgets/statistics-panel';

const readNow = () => new Date().toISOString();

const numericDate = (date: string) => date.split('-').reverse().join('.');

const localTime = (instant: string) =>
    new Intl.DateTimeFormat('ru-RU', {
        timeZone: STATISTICS_ZONE,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).format(new Date(instant));

export function useStatisticsPage({
    search,
}: {
    search: string;
}): StatisticsViewProps {
    const selection = statisticsLocation(search);
    const selectionUrl = statisticsUrl(selection);

    const navigate = useNavigate();

    const { profile } = useServiceSession();

    const [revision, setRevision] = useState(0);

    const request = useMemo(
        () => ({ search, now: readNow(), revision }),
        [search, revision],
    );

    const refresh = () => setRevision((value) => value + 1);

    useEffect(() => {
        const visibilityChange = () => {
            if (document.visibilityState === 'visible') {
                setRevision((value) => value + 1);
            }
        };
        const timer = window.setInterval(() => {
            if (kyivDate(readNow()) !== kyivDate(request.now)) {
                setRevision((value) => value + 1);
            }
        }, 1000);

        document.addEventListener('visibilitychange', visibilityChange);

        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', visibilityChange);
        };
    }, [request.now]);

    const period = statisticsPeriod(selection, request.now);

    const range = period.kind === 'ok' ? period.data : undefined;

    const date = selection.date ?? kyivDate(request.now);

    const selectedDateLabel = statisticsDateLabel(selection);

    function getPeriodText() {
        if (selectedDateLabel) {
            return selectedDateLabel;
        }
        if ((selection.period ?? 'today') === 'today') {
            return 'сегодня, ' + numericDate(date);
        }

        return 'последние ' + Number(selection.period) * 24 + ' ч';
    }

    const periodLabel = 'Период: ' + getPeriodText();

    const zoneLabel = range
        ? STATISTICS_ZONE +
          ', ' +
          ((selection.period ?? 'today') === 'today' && !selectedDateLabel
              ? 'до ' + localTime(range.endAt)
              : numericDate(kyivDate(range.startAt)) +
                ' ' +
                localTime(range.startAt) +
                ' — ' +
                numericDate(kyivDate(range.endAt)) +
                ' ' +
                localTime(range.endAt))
        : STATISTICS_ZONE;

    function getSourceLabel(): 'Work.ua' | 'Robota.ua' | 'Work.ua + Robota.ua' {
        switch (selection.source) {
            case 'work':
                return 'Work.ua';
            case 'robotaua':
                return 'Robota.ua';
            default:
                return 'Work.ua + Robota.ua';
        }
    }

    const sourceLabel = getSourceLabel();

    const desktopPeriodLabel = range
        ? periodLabel +
          ', ' +
          (kyivDate(range.startAt) === kyivDate(range.endAt)
              ? localTime(range.startAt) + '–' + localTime(range.endAt)
              : numericDate(kyivDate(range.startAt)) +
                ' ' +
                localTime(range.startAt) +
                ' — ' +
                numericDate(kyivDate(range.endAt)) +
                ' ' +
                localTime(range.endAt)) +
          ' (' +
          STATISTICS_ZONE +
          '). Источники: ' +
          sourceLabel
        : periodLabel;

    const query = useQuery({
        queryKey: [
            'statistics',
            profile?.id,
            selectionUrl,
            range?.startAt,
            range?.endAt,
            request.revision,
        ],
        enabled: profile?.canManageParsers === true && Boolean(range),
        retry: false,
        refetchOnWindowFocus: false,
        placeholderData: (previous, previousQuery) =>
            previousQuery?.queryKey[1] === profile?.id &&
            previousQuery?.queryKey[2] === selectionUrl &&
            previous?.result.kind === 'ok'
                ? previous
                : undefined,
        queryFn: async () => ({
            result: await loadStatistics(runtime.services.statistics.read, {
                source: selection.source ?? 'all',
                startAt: range!.startAt,
                endAt: range!.endAt,
            }),
            labels: { periodLabel, zoneLabel, desktopPeriodLabel },
        }),
    });

    const result = query.data?.result;
    const snapshot = result?.kind === 'ok' ? result.data : undefined;

    function getState():
        | 'error'
        | 'loading'
        | 'unavailable'
        | 'offline'
        | 'empty'
        | 'ready' {
        if (period.kind !== 'ok') {
            return 'error';
        }
        if (query.isPending) {
            return 'loading';
        }
        if (result?.kind === 'unavailable') {
            return 'unavailable';
        }
        if (result?.kind === 'error' && result.code === 'network') {
            return 'offline';
        }
        if (query.isError || result?.kind === 'error') {
            return 'error';
        }
        if (
            snapshot &&
            snapshot.totals.total === 0 &&
            snapshot.totals.pending === 0 &&
            !snapshot.rows.some((row) => row.cities.length)
        ) {
            return 'empty';
        }

        return 'ready';
    }

    const state = getState();

    const labels = snapshot
        ? query.data!.labels
        : { periodLabel, zoneLabel, desktopPeriodLabel };

    function getErrorMessage() {
        if (period.kind === 'error') {
            return period.message;
        }
        if (result?.kind === 'unavailable') {
            return result.reason;
        }
        if (result?.kind === 'error' && result.code === 'contract') {
            return result.message;
        }

        return undefined;
    }

    return {
        state,
        updating: query.isFetching && Boolean(snapshot),
        selection,
        snapshot,
        now: request.now,
        ...labels,
        message: getErrorMessage(),
        onSource: (source) => navigate(statisticsUrl({ ...selection, source })),
        onPeriod: (period) =>
            navigate(statisticsUrl({ source: selection.source, period })),
        onRange: (from, to) =>
            navigate(statisticsUrl({ source: selection.source, from, to })),
        onRetry: refresh,
    };
}
