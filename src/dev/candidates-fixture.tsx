import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPin, Warning } from '@phosphor-icons/react';
import { Shell } from '@/widgets/shell';
import { parseCandidateLocation } from '@/app/candidate-location';
import { CandidateListView, type ListState } from '@/pages/candidates';
import { CandidatePreview } from '@/widgets/candidate-preview';
import { resumeStatusEntries } from '@/entities/candidate';
import { seed } from '@/shared/mocks/seed';
import type { Candidate, Status } from '@/shared/api/contracts';
import { candidateNoticesStyles as styles } from '@/features/candidates/styles';
const names = [
  'Анна Коваленко',
  'Максим Бондаренко',
  'Ольга Мельник',
  'Дмитрий Ткаченко',
  'Ирина Шевченко',
];
const cities = ['Днепр', 'Киев', 'Львов', 'Одесса', 'Днепр'];
const roles = [
  'Менеджер по продажам',
  'Оператор call-центра',
  'Рекрутер',
  'Администратор',
  'Менеджер по продажам',
];
const items: Candidate[] = seed()
  .candidates.slice(0, 5)
  .map((candidate, index) => ({
    ...candidate,
    fullName: names[index]!,
    jobTitle: roles[index]!,
    city: cities[index]!,
    age: 28,
    photoUrl: index === 0 ? '/design/candidates/anna.png' : null,
    experience:
      '4 года опыта в B2C и B2B, ведение переговоров, работа с возражениями, сопровождение сделок, CRM.',
    originalUrl: 'https://example.com/resume',
  }));
const counts = Object.fromEntries(
  resumeStatusEntries().map(({ code }, index) => [
    code,
    [33, 12, 2, 3, 8, 4, 2, 6, 1, 2, 1, 2, 3, 1, 2, 1, 2, 5, 7, 3, 1, 4][index],
  ]),
) as Record<Status, number>;
export function CandidatesFixture() {
  const [params] = useSearchParams();
  const status = (params.get('state') ?? 'ready') as ListState;
  const [state, setState] = useState({
    ...parseCandidateLocation(''),
    statuses:
      status === 'seen' || !window.matchMedia('(max-width: 1023px)').matches
        ? ['new' as Status]
        : [],
    selected: 1,
  });
  const [note, setNote] = useState('Готова обсудить вакансию.');
  const [candidateStatus, setCandidateStatus] = useState<Status>('new');
  const noop = () => {};
  return (
    <Shell
      activePath="/app/candidates"
      profile={{
        id: '001',
        username: 'figma',
        displayName: 'Алексей',
        role: 'client',
      }}
      avatarLabel="АЛ"
      newCount={3}
      onLogout={noop}
    >
      <CandidateListView
        state={state}
        status={status}
        page={{
          items: status === 'ready' ? items : [],
          count: status === 'ready' ? 33 : 0,
          page: 1,
          pageSize: 5,
          totalPages: 7,
        }}
        cities={['Днепр', 'Киев', 'Львов', 'Одесса'].map((label, index) => ({
          code: ['dnipro', 'kyiv', 'lviv', 'odesa'][index]!,
          label,
          residenceCity: label,
        }))}
        counts={
          status === 'empty'
            ? (Object.fromEntries(
                resumeStatusEntries().map(({ code }) => [code, 0]),
              ) as Record<Status, number>)
            : counts
        }
        search={state.q}
        onSearch={(q) => setState({ ...state, q })}
        onFilter={(patch) => setState({ ...state, ...patch })}
        onUpdate={(patch) => setState({ ...state, ...patch })}
        onOpen={(id) => setState({ ...state, selected: id })}
        onRetry={noop}
        summaries={{
          1: '4 года опыта',
          2: '2 года опыта',
          3: '5 лет опыта',
          4: '3 года опыта',
          5: '4 года опыта',
        }}
        notices={
          <>
            {status === 'ready' && (
              <button
                className={`crm-element crm-action crm-control ${styles.arrivals}`}
              >
                <MapPin className="crm-element crm-icon" size={16} />
                Днепр, +1 новый кандидат
              </button>
            )}
            <span className={`crm-element crm-content ${styles.warning}`}>
              <Warning className="crm-element crm-icon" size={16} />
              Work.ua — осталось 7 дней
            </span>
          </>
        }
        preview={
          <CandidatePreview
            candidate={items[0]!}
            city="Днепр"
            status={candidateStatus}
            note={note}
            experienceTitle="Продажи и работа с клиентами"
            phoneLabel="+380 •• ••• •• 21"
            onStatus={setCandidateStatus}
            onNote={setNote}
            onSave={noop}
            onCopy={noop}
            onContact={noop}
          />
        }
      />
    </Shell>
  );
}
