import { useSearchParams } from 'react-router-dom';
import { Shell } from '@/widgets/shell';
import {
  ImportView,
  PublishedResumeView,
  type ImportState,
} from '@/widgets/import-panel';
import { seed } from '@/shared/mocks/seed';
import type { ModerationReview } from '@/shared/api/contracts';
export function ImportFixture() {
  const [params] = useSearchParams(),
    state = params.get('state') ?? 'link',
    noop = () => {};
  const candidate = {
    ...seed().candidates[0],
    source: state === 'robota' ? ('robotaua' as const) : ('work' as const),
    externalId: '1234567',
    fullName: ['duplicate', 'success'].includes(state)
      ? 'Анны Коваленко'
      : 'Анна Коваленко',
    jobTitle: 'Менеджер по продажам',
    photoUrl: '/design/candidates/anna.png',
    city: 'Днепр',
    age: 28,
    experience:
      '4 года опыта в B2C и B2B, сопровождение сделок и работа с CRM.',
    education: null,
    workLocations: null,
    phone: '+380 67 123 45 67',
    originalUrl:
      state === 'robota'
        ? 'https://robota.ua/candidates/1234567'
        : 'https://www.work.ua/resumes/1234567/',
  };
  const review: ModerationReview = {
    candidate,
    revision: 0,
    skipped: false,
    position: null,
    total: 0,
    nextId: null,
    duplicate: { kind: 'none' },
    lastAction: {
      actor: 'Ирина',
      event: 'resume.import',
      occurredAt: '2026-12-05T14:32:00Z',
    },
  };
  return (
    <Shell
      activePath={
        state === 'readonly' ? '/admin/resumes' : '/admin/resumes/import'
      }
      profile={{
        id: '001',
        username: 'figma',
        displayName: 'Ирина',
        role: 'admin',
      }}
      avatarLabel="ИС"
      onLogout={noop}
    >
      {state === 'readonly' ? (
        <PublishedResumeView
          review={review}
          onBack={noop}
          actionTime="Сегодня, 14:32"
        />
      ) : (
        <ImportView
          state={state === 'robota' ? 'preview' : (state as ImportState)}
          candidate={candidate}
          url={
            state === 'link'
              ? ''
              : state === 'invalid'
                ? 'https://example.com/profile'
                : candidate.originalUrl
          }
          phone={
            state === 'phoneinvalid'
              ? '+380 67 12'
              : ['adding', 'adderror'].includes(state)
                ? candidate.phone
                : ''
          }
          onPhone={noop}
          onUrl={noop}
          onLoad={noop}
          onAdd={noop}
          onCancel={noop}
          onOpen={noop}
        />
      )}
    </Shell>
  );
}
