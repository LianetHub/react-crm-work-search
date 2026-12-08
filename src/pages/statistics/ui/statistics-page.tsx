import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/use-service-session';
import { loadStatistics } from '@/shared/api/statistics';
import {
  STATISTICS_ZONE,
  kyivDate,
  statisticsLocation,
  statisticsDateLabel,
  statisticsPeriod,
  statisticsUrl,
} from '@/shared/lib/statistics-period';
import { StatisticsView } from '@/widgets/statistics-panel';
const readNow = () => new Date().toISOString();
const numericDate = (date: string) => date.split('-').reverse().join('.');
const localTime = (instant: string) =>
  new Intl.DateTimeFormat('ru-RU', {
    timeZone: STATISTICS_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(instant));
export function StatisticsPage() {
  const location = useLocation();
  return <StatisticsRequest search={location.search} />;
}
function StatisticsRequest({ search }: { search: string }) {
  const selection = statisticsLocation(search);
  const navigate = useNavigate();
  const { profile } = useServiceSession();

  const [revision, setRevision] = useState(0);

  const request = useMemo(
    () => ({ search, now: readNow(), revision }),
    [search, revision],
  );

  const refresh = () => setRevision((value) => value + 1);

  useEffect(() => {
    const focus = () => setRevision((value) => value + 1);
    const timer = window.setInterval(() => {
      if (kyivDate(readNow()) !== kyivDate(request.now)) {
        setRevision((value) => value + 1);
      }
    }, 1000);

    window.addEventListener('focus', focus);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', focus);
    };
  }, [request.now]);

  const period = statisticsPeriod(selection, request.now);
  const range = period.kind === 'ok' ? period.data : undefined;
  const date = selection.date ?? kyivDate(request.now);
  const selectedDateLabel = statisticsDateLabel(selection);

  const periodLabel =
    'Период: ' +
    (selectedDateLabel
      ? selectedDateLabel
      : (selection.period ?? 'today') === 'today'
        ? 'сегодня, ' + numericDate(date)
        : 'последние ' + Number(selection.period) * 24 + ' ч');

  const zoneLabel = range
    ? STATISTICS_ZONE +
      ' · ' +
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
  const sourceLabel =
    selection.source === 'work'
      ? 'Work.ua'
      : selection.source === 'robotaua'
        ? 'Robota.ua'
        : 'Work.ua + Robota.ua';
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
  // Keep a complete snapshot and its captions together while a new selection loads.
  const query = useQuery({
    queryKey: [
      'statistics',
      profile?.id,
      selection.source,
      range?.startAt,
      range?.endAt,
      request.revision,
    ],
    enabled: profile?.role === 'admin' && Boolean(range),
    retry: false,
    refetchOnWindowFocus: false,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === profile?.id &&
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
  const result = query.data?.result,
    snapshot = result?.kind === 'ok' ? result.data : undefined;
  const state =
    period.kind !== 'ok'
      ? 'error'
      : query.isPending
        ? 'loading'
        : result?.kind === 'unavailable'
          ? 'unavailable'
          : result?.kind === 'error' && result.code === 'network'
            ? 'offline'
            : query.isError || result?.kind === 'error'
              ? 'error'
              : snapshot &&
                  snapshot.totals.total === 0 &&
                  snapshot.totals.pending === 0
                ? 'empty'
                : 'ready';
  const labels = snapshot
    ? query.data!.labels
    : { periodLabel, zoneLabel, desktopPeriodLabel };
  return (
    <StatisticsView
      state={state}
      updating={query.isFetching && Boolean(snapshot)}
      selection={selection}
      snapshot={snapshot}
      now={request.now}
      {...labels}
      message={
        period.kind === 'error'
          ? period.message
          : result?.kind === 'unavailable'
            ? result.reason
            : result?.kind === 'error' && result.code === 'contract'
              ? result.message
              : undefined
      }
      onSource={(source) => navigate(statisticsUrl({ ...selection, source }))}
      onPeriod={(period) =>
        navigate(statisticsUrl({ source: selection.source, period }))
      }
      onRange={(from, to) =>
        navigate(statisticsUrl({ source: selection.source, from, to }))
      }
      onRetry={refresh}
    />
  );
}
