import { useSearchParams } from 'react-router-dom';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { Shell } from '@/widgets/shell';
import { QueueView, type QueueViewState } from '@/widgets/queue-panel';
import { PurgeDialog, type PurgeState } from '@/features/queue';
import { seed } from '@/shared/mocks/seed';
export function QueueFixture() {
  const narrow = useNarrowViewport();
  const [params] = useSearchParams(),
    scenario = params.get('state') ?? 'ready',
    skipped = scenario === 'skipped' || scenario === 'empty-skipped',
    noop = () => {};
  const names = skipped
    ? [
        'Анна Коваленко',
        'Сергей Кравченко',
        'Елена Савченко',
        'Виктор Петренко',
      ]
    : [
        'Анна Коваленко',
        'Максим Бондаренко',
        'Ольга Мельник',
        'Дмитрий Ткаченко',
      ];
  const positions = [
    'Менеджер по продажам',
    'Оператор call-центра',
    'Рекрутер',
    'Администратор',
  ];
  const rows = seed()
    .candidates.slice(0, 4)
    .map((candidate, i) => ({
      candidate: { ...candidate, fullName: names[i], jobTitle: positions[i] },
      meta: [
        'Днепр, 28 лет',
        'Киев, 25 лет',
        'Львов, 31 год',
        'Одесса, 29 лет',
      ][i],
      arrival: 'Сегодня, ' + ['14:32', '14:28', '14:21', '14:15'][i],
    }));
  const modal = ['confirm', 'purging', 'purge-error', 'conflict'].includes(
    scenario,
  );
  const summary = {
    pending:
      scenario === 'empty'
        ? 0
        : scenario === 'empty-skipped' && narrow
          ? 48
          : skipped
            ? 47
            : 48,
    approvedToday: 126,
    skipped: scenario === 'empty-skipped' ? 0 : skipped ? 8 : 7,
  };
  return (
    <Shell
      activePath="/admin/resumes"
      profile={{
        id: '001',
        username: 'figma',
        displayName: 'Ирина',
        role: 'admin',
      }}
      avatarLabel="ИС"
      onLogout={noop}
    >
      <QueueView
        state={
          modal || scenario === 'skipped'
            ? 'ready'
            : scenario === 'empty-skipped'
              ? 'empty'
              : (scenario as QueueViewState)
        }
        location={{
          source: 'all',
          status: skipped ? 'skipped' : 'pending',
          page: 1,
        }}
        rows={rows}
        count={skipped ? 8 : 48}
        summary={summary}
        onChange={noop}
        onOpen={noop}
        onAdd={noop}
        onClear={noop}
        onRetry={noop}
      />
      {modal && (
        <PurgeDialog
          state={scenario as PurgeState}
          preview={{
            sources: ['work', 'robotaua'],
            count: scenario === 'conflict' ? 56 : 55,
            token: 'fixture',
          }}
          sources={['work', 'robotaua']}
          onConfirm={noop}
          onClose={noop}
        />
      )}
    </Shell>
  );
}
