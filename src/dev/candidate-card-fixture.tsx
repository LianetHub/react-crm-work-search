import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FloppyDisk, Trash } from '@phosphor-icons/react';
import { Shell } from '@/widgets/shell';
import { CandidateCard, CandidateCardState } from '@/widgets/candidate-card';
import { ToastNotice } from '@/shared/ui/toasts';
import { Dialog } from '@/shared/ui/dialog';
import { candidateFeedbackStyles as feedbackStyles } from '@/widgets/candidate-card/styles';
import { seed } from '@/shared/mocks/seed';
import type { Status } from '@/shared/api/contracts';
const candidate = {
  ...seed().candidates[0]!,
  fullName: 'Анна Коваленко',
  jobTitle: 'Менеджер по продажам',
  age: 28,
  city: 'Днепр',
  photoUrl: '/design/candidates/anna.png',
  experience:
    'Продажи B2C и B2B, переговоры, работа с возражениями, сопровождение сделок и ведение CRM.',
  education: 'ДНУ, Менеджмент, 2016–2020',
  originalUrl: 'https://example.com/resume',
};
export function CandidateCardFixture() {
  const [params] = useSearchParams();
  const state = params.get('state') ?? 'ready';
  const [note, setNote] = useState(
    'Занята, попросила перезвонить через 15 минут.',
  );
  const [status, setStatus] = useState<Status>('callback');
  const [reminderOpen, setReminderOpen] = useState(false);
  const noop = () => {};
  const messages: Record<
    string,
    { title: string; text: string; tone: 'success' | 'warning' | 'danger' }
  > = {
    nophone: {
      title: 'Телефон не указан',
      text: 'Связь через мессенджеры будет доступна после добавления телефона',
      tone: 'danger',
    },
    saving: {
      title: 'Сохраняем заметку',
      text: 'Сохраняем текст личной заметки.',
      tone: 'warning',
    },
    saveerror: {
      title: 'Заметка не сохранена',
      text: 'Текст остался в поле. Попробуйте ещё раз.',
      tone: 'danger',
    },
    success: {
      title: 'Заметка сохранена',
      text: 'Текст заметки обновлён.',
      tone: 'success',
    },
    messenger: {
      title: 'Не удалось открыть мессенджер',
      text: 'Браузер заблокировал новое окно. Разрешите открытие или скопируйте номер.',
      tone: 'danger',
    },
  };
  return (
    <Shell
      activePath="/app/candidates/1"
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
      {state === 'loading' || state === 'error' ? (
        <CandidateCardState
          loading={state === 'loading'}
          title="Не удалось загрузить карточку"
          name="Анна Коваленко"
          source="Work.ua"
          accessLabel="Доступно по подписке"
          onBack={noop}
          onRetry={noop}
        />
      ) : (
        <CandidateCard
          candidate={
            state === 'nophone'
              ? { ...candidate, phone: null }
              : state === 'long'
                ? {
                    ...candidate,
                    fullName:
                      'Очень длинное составное имя кандидата для проверки переноса',
                    experience:
                      'Длинный опыт работы: продажи, сопровождение клиентов и ведение переговоров.\n'.repeat(
                        20,
                      ),
                    education:
                      'Несколько учебных заведений и программ профессионального обучения.\n'.repeat(
                        8,
                      ),
                  }
                : candidate
          }
          city="Днепр"
          status={status}
          note={note}
          experienceTitle="Менеджер по продажам, 2022–2026"
          skills="Украинский, русский, CRM, продажи"
          phoneLabel="+380 •• ••• •• 21"
          accessLabel="Доступно по подписке"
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
        />
      )}
      {messages[state] && <ToastNotice {...messages[state]!} />}
      {state === 'unsaved' && (
        <Dialog
          backdrop
          mobileLayout="stacked"
          panelClassName={feedbackStyles.unsaved}
          title="Сохранить изменения?"
          text="Заметка не сохранена. Сохраните её перед уходом или продолжите без сохранения."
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
      {state === 'clear' && (
        <Dialog
          backdrop
          mobileLayout="stacked"
          icon="warning"
          title="Очистить личную заметку?"
          text="Текст заметки будет удалён."
          cancelLabel="Отмена"
          onClose={noop}
          confirmLabel="Очистить"
          confirmVariant="dangerSoft"
          confirmIcon={<Trash className="crm-element crm-icon" size={20} />}
          onConfirm={noop}
        />
      )}
    </Shell>
  );
}
