import { useSearchParams } from 'react-router-dom';
import { Shell } from '@/widgets/shell';
import { StatisticsView } from '@/widgets/statistics-panel';
import type { Statistics } from '@/shared/api/contracts';
export function StatisticsFixture() {
  const [params] = useSearchParams(),
    state = params.get('state') ?? 'all',
    original = params.has('original'),
    noop = () => {};
  const range = {
    startAt: '2026-12-01T22:00:00.000Z',
    endAt: '2026-12-02T14:00:00.000Z',
  };
  const rows: Statistics[] = [
    {
      ...range,
      source: 'work',
      manual: 52,
      automatic: 26,
      pending: 30,
      total: 78,
    },
    {
      ...range,
      source: 'robotaua',
      manual: 32,
      automatic: 16,
      pending: 18,
      total: 48,
    },
  ];
  const source =
    state === 'work' ? 'work' : state === 'robotaua' ? 'robotaua' : 'all';
  const totals: Statistics =
    source === 'all'
      ? { ...range, source, manual: 84, automatic: 42, pending: 48, total: 126 }
      : rows.find((r) => r.source === source)!;
  if (state === 'empty') {
    for (const row of [...rows, totals]) {
      Object.assign(row, { manual: 0, automatic: 0, pending: 0, total: 0 });
    }
  }
  return (
    <Shell
      activePath="/admin/statistics"
      profile={{
        id: '001',
        username: 'figma',
        displayName: 'Ирина',
        role: 'admin',
      }}
      avatarLabel="ИС"
      onLogout={noop}
    >
      <StatisticsView
        state={
          ['loading', 'empty', 'error', 'offline'].includes(state)
            ? (state as 'loading' | 'empty' | 'error' | 'offline')
            : 'ready'
        }
        selection={{ source, period: 'today' }}
        snapshot={{
          totals,
          rows:
            source === 'all' ? rows : rows.filter((r) => r.source === source),
        }}
        now="2026-12-02T14:00:00.000Z"
        periodLabel={
          original
            ? 'Период: сегодня, 02 декабря 2026'
            : 'Период: сегодня, 02.12.2026'
        }
        zoneLabel={original ? '' : 'Europe/Kyiv · до 16:00'}
        desktopPeriodLabel={
          original
            ? 'Период: сегодня, 02 декабря 2026, Источники: Work.ua + Robota.ua'
            : 'Период: сегодня, 02.12.2026, 00:00–16:00 (Europe/Kyiv). Источники: Work.ua + Robota.ua'
        }
        initialCalendarOpen={['calendar', 'invaliddate', 'futuredate'].includes(
          state,
        )}
        originalLabels={original}
        onSource={noop}
        onPeriod={noop}
        onDate={noop}
        onRetry={noop}
      />
    </Shell>
  );
}
