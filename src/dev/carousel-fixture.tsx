import { ToastNotice } from '@/shared/ui/toasts';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Shell } from '@/widgets/shell';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { CandidateCard } from '@/widgets/candidate-card';
import {
  CarouselHeader,
  CarouselNavigation,
  CarouselResult,
  type CarouselState,
} from '@/pages/carousel';
import { Dialog } from '@/shared/ui/dialog';
import { FloppyDisk } from '@phosphor-icons/react';
import { seed } from '@/shared/mocks/seed';
import type { Status } from '@/shared/api/contracts';
export function CarouselFixture() {
  const [params] = useSearchParams(),
    narrow = useNarrowViewport();
  const state = params.get('state') ?? 'ready';
  const view: CarouselState = ['loading', 'empty', 'end', 'error'].includes(
    state,
  )
    ? (state as CarouselState)
    : 'ready';
  const [note, setNote] = useState(
    narrow
      ? 'Занята, попросила перезвонить через 15 минут.'
      : 'Попросила перезвонить через 15 минут',
  );
  const [status, setStatus] = useState<Status>('callback');
  const [reminderOpen, setReminderOpen] = useState(false);
  const candidate = {
    ...seed().candidates[0]!,
    fullName: 'Анна Коваленко',
    jobTitle: 'Менеджер по продажам',
    age: 28,
    city: 'Днепр',
    photoUrl: '/design/candidates/anna.png',
    experience: narrow
      ? 'Продажи B2C и B2B, переговоры, работа с возражениями, сопровождение сделок и ведение CRM.'
      : 'B2C и B2B, ведение переговоров, работа с возражениями, сопровождение сделок и CRM.',
    education: 'ДНУ, Менеджмент, 2016–2020',
    originalUrl: 'https://example.com/resume',
  };
  const noop = () => {};
  const header = (
    <CarouselHeader
      source="Work.ua"
      status="Новые"
      count={view === 'ready' ? 33 : 0}
      state={view}
      onList={noop}
      onFilter={noop}
    />
  );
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
      {view !== 'ready' ? (
        <CarouselResult state={view} header={header} onAction={noop} />
      ) : (
        <CandidateCard
          variant="carousel"
          header={header}
          context="Источник Work.ua, статус Новые"
          candidate={candidate}
          city="Днепр"
          status={status}
          note={note}
          experienceTitle={
            narrow
              ? 'Менеджер по продажам, 2022–2026'
              : '4 года опыта в продажах'
          }
          skills="Украинский, русский, CRM, продажи"
          phoneLabel="+380 •• ••• •• 21"
          onStatus={(next) => {
            setStatus(next);
            if (next !== 'callback') {
              setReminderOpen(false);
            }
          }}
          onNote={setNote}
          onSave={noop}
          onCopy={noop}
          onContact={noop}
          onBack={noop}
          saving={state === 'saving'}
          reminderVisible={status === 'callback'}
          reminderOpen={reminderOpen}
          onOpenReminder={() => setReminderOpen(true)}
          onCloseReminder={() => setReminderOpen(false)}
          onScheduleReminder={() => setReminderOpen(false)}
          footer={
            <>
              {state === 'saveerror' && (
                <ToastNotice
                  title="Заметка не сохранена"
                  text="Статус сохранён. Текст заметки остался в поле; повторите сохранение."
                  tone="danger"
                />
              )}
              <CarouselNavigation
                position={1}
                count={33}
                onPrevious={noop}
                onNext={noop}
              />
            </>
          }
        />
      )}
      {state === 'unsaved' && (
        <Dialog
          backdrop
          mobileLayout="stacked"
          title="Сохранить изменения?"
          text="Статус или заметка не сохранены. Сохраните изменения перед уходом или продолжите без сохранения."
          icon="warning"
          cancelLabel="Остаться"
          onClose={noop}
          extraAction={{ label: 'Не сохранять', onClick: noop }}
          confirmLabel="Сохранить и перейти"
          confirmIcon={
            <FloppyDisk className="crm-element crm-icon" size={20} />
          }
          onConfirm={noop}
        />
      )}
    </Shell>
  );
}
