import { useSearchParams } from 'react-router-dom';
import { Shell } from '@/widgets/shell';
import {
  ModerationView,
  RejectDialog,
  type ReviewState,
  type RejectState,
} from '@/widgets/moderation-panel';
import { seed } from '@/shared/mocks/seed';
import type { ModerationReview } from '@/shared/api/contracts';
export function ModerationFixture() {
  const [params] = useSearchParams(),
    state = params.get('state') ?? 'ready',
    noop = () => {},
    skipped = state === 'skipped';
  const review: ModerationReview = {
    candidate: {
      ...seed().queue[0],
      fullName: 'Анна Коваленко',
      jobTitle: 'Менеджер по продажам',
      photoUrl: '/design/candidates/anna.png',
      city: 'Днепр',
      age: 28,
      experience:
        '4 года опыта в продажах B2C и B2B. Переговоры, работа с возражениями, сопровождение сделок и ведение CRM.',
      originalUrl: 'https://www.work.ua/resumes/123456/',
    },
    revision: 0,
    skipped,
    position: 1,
    total: skipped ? 8 : 48,
    nextId: 102,
    duplicate: { kind: 'none' },
    lastAction: {
      actor: skipped ? 'Ирина' : 'Система',
      event: skipped ? 'resume.skip' : 'resume.arrived',
      occurredAt: '2026-12-05T14:32:00Z',
    },
  };
  const modal = ['confirm', 'rejecting', 'rejecterror'].includes(state);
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
      <ModerationView
        state={modal || skipped ? 'ready' : (state as ReviewState)}
        review={review}
        phone={
          state === 'invalid'
            ? '+380 67 12'
            : ['saving', 'saveerror'].includes(state)
              ? '+380 67 123 45 67'
              : ''
        }
        onPhone={noop}
        arrival="Сегодня, 14:32"
        actionTime={skipped ? 'Сегодня, 14:33' : 'Сегодня, 14:32'}
        onBack={noop}
        onRetry={noop}
        onNext={noop}
        onApprove={noop}
        onReject={noop}
        onSkip={noop}
      />
      {modal && (
        <RejectDialog
          state={state as RejectState}
          name="Анна Коваленко"
          job="менеджер по продажам"
          source="Work.ua"
          comment=""
          onComment={noop}
          onConfirm={noop}
          onClose={noop}
        />
      )}
    </Shell>
  );
}
