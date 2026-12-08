import { Text, Title } from '@/shared/ui/typography';
import { useState, type ReactNode } from 'react';
import {
  ArrowClockwiseIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  FunnelIcon,
  ListIcon,
  SquaresFourIcon,
} from '@phosphor-icons/react';
import { Segmented } from '@/shared/ui/segmented';
import { candidateRowsStyles as candidateStyles } from '@/widgets/candidate-rows/styles';
import { Button } from '@/shared/ui/button';
import { ResultState } from '@/shared/ui/result-state';
import {
  CandidateCardSkeleton,
  CandidateCard,
  CandidateCardFeedback,
  CandidateClearDialog,
} from '@/widgets/candidate-card';
import {
  usePageLoading,
  CandidateFilters,
  useCarousel,
} from '@/features/candidates';
import { RESUME_STATUS_LABELS } from '@/entities/candidate';
import { useNarrowViewport } from '@/shared/lib/hooks';
import styles from './carousel.module.scss';

export type CarouselState = 'ready' | 'loading' | 'empty' | 'end' | 'error';
export function CarouselHeader({
  source,
  status,
  count,
  state,
  onList,
  onFilter,
}: {
  source: string;
  status: string;
  count?: number;
  state: CarouselState;
  onList: () => void;
  onFilter: () => void;
}) {
  const narrow = useNarrowViewport();
  function getCountText(): 'кандидат' | 'кандидата' | 'кандидатов' {
    if (count === 1) {
      return 'кандидат';
    }
    if (
      count !== undefined &&
      count % 10 >= 2 &&
      count % 10 <= 4 &&
      !(count % 100 >= 12 && count % 100 <= 14)
    ) {
      return 'кандидата';
    }
    return 'кандидатов';
  }

  const countText = getCountText();
  function getSelectionLabel() {
    switch (state) {
      case 'loading':
        return 'Загружаем выборку…';
      case 'error':
        return 'Количество не загружено';
      default:
        return `${count ?? 0} ${countText} в выборке`;
    }
  }

  return (
    <>
      <header
        className={`crm-element crm-header ${styles.heading}`}
        data-carousel
      >
        <Title as="h1" className="crm-element crm-title">
          Карусель кандидатов
        </Title>
        <Text as="p" className="crm-element crm-text">
          {source} / {status}, Последовательная обработка резюме
        </Text>
      </header>
      <div className={`crm-element crm-layout ${styles.controls}`}>
        <div className={`crm-element crm-layout ${candidateStyles.view}`}>
          <Segmented
            label="Вид кандидатов"
            value="carousel"
            options={[
              {
                value: 'list',
                label: 'Список',
                icon: <ListIcon className="crm-element crm-icon" size={16} />,
              },
              {
                value: 'carousel',
                label: 'Карусель',
                icon: (
                  <SquaresFourIcon className="crm-element crm-icon" size={16} />
                ),
              },
            ]}
            onChange={(view) => {
              if (view === 'list') {
                onList();
              }
            }}
          />
        </div>
        <div className={`crm-element crm-layout ${styles.filterContext}`}>
          {narrow && (
            <Text as="p" className="crm-element crm-text">
              {source} · {status}
            </Text>
          )}
          <Button
            className={styles.filter}
            variant="secondary"
            onClick={onFilter}
            aria-label="Фильтры"
            icon={
              narrow ? (
                <FunnelIcon className="crm-element crm-icon" size={20} />
              ) : undefined
            }
          >
            {narrow ? 'Фильтры' : status}
            {!narrow &&
              state !== 'error' &&
              (state === 'loading' || count != null) && (
                <span className={`crm-element crm-content ${styles.badge}`}>
                  {state === 'loading' ? (
                    <Text as="i" className="crm-element crm-indicator" />
                  ) : (
                    count
                  )}
                </span>
              )}
          </Button>
        </div>
        <Text as="p" className="crm-element crm-text">
          {getSelectionLabel()}
        </Text>
      </div>
    </>
  );
}
export function CarouselNavigation({
  position,
  count,
  onPrevious,
  onNext,
  busy = false,
}: {
  position?: number;
  count: number;
  onPrevious: () => void;
  onNext: () => void;
  busy?: boolean;
}) {
  const narrow = useNarrowViewport();
  return (
    <nav
      className={`crm-element crm-navigation ${styles.navigation}`}
      aria-label="Переход между кандидатами"
    >
      <Button
        variant="secondary"
        icon={<ArrowLeftIcon className="crm-element crm-icon" size={20} />}
        disabled={position === 1 || busy}
        onClick={onPrevious}
      >
        Предыдущий
      </Button>
      <div className="crm-element crm-layout">
        {position != null && (
          <Text as="p" className="crm-element crm-text">
            {narrow ? (
              `Карточка ${position} из ${count}`
            ) : (
              <>
                Карточка{' '}
                <span className={`crm-element crm-content ${styles.badge}`}>
                  {position}
                </span>{' '}
                из {count}
              </>
            )}
          </Text>
        )}
        {position != null && !narrow && (
          <progress
            className="crm-element crm-progress"
            aria-label="Позиция в выборке"
            value={position ?? 0}
            max={Math.max(1, count)}
          />
        )}
      </div>
      <Button
        variant="primary"
        icon={<ArrowRightIcon className="crm-element crm-icon" size={20} />}
        iconPosition="end"
        disabled={busy}
        onClick={onNext}
      >
        Следующий
      </Button>
    </nav>
  );
}
export function CarouselResult({
  state,
  header,
  onAction,
  issue,
}: {
  state: Exclude<CarouselState, 'ready'>;
  header: ReactNode;
  onAction: () => void;
  issue?: string;
}) {
  const narrow = useNarrowViewport();
  const messages = {
    empty: [
      'В выборке нет кандидатов',
      'Измените источник, статус или город, чтобы начать обработку.',
      'Изменить фильтры',
    ],
    end: [
      'Все кандидаты просмотрены',
      narrow
        ? 'Вы дошли до конца выбранной подборки. Статусы и заметки доступны в карточках.'
        : 'Вы дошли до конца выбранной подборки. Сохранённые статусы и заметки доступны в\nкарточках.',
      'Вернуться к списку',
    ],
    error: [
      issue ?? 'Не удалось загрузить резюме',
      narrow
        ? 'Попробуйте ещё раз. Выбранные фильтры сохранены.'
        : 'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
      'Повторить загрузку',
    ],
  };
  return (
    <section className={`crm-element crm-section ${styles.page}`}>
      {header}
      {state === 'loading' ? (
        <CandidateCardSkeleton showProgress={false} />
      ) : (
        <div
          className={`crm-element crm-layout ${styles.result} ${state === 'error' ? styles.error : ''}`}
        >
          <ResultState
            title={messages[state][0]!}
            text={messages[state][1]}
            actionLabel={messages[state][2]}
            actionIcon={
              state === 'error' && !narrow ? (
                <ArrowClockwiseIcon
                  className="crm-element crm-icon"
                  data-refresh-icon
                  size={20}
                />
              ) : undefined
            }
            onAction={onAction}
          />
        </div>
      )}
    </section>
  );
}
export function CarouselPage() {
  const model = useCarousel(),
    card = model.card;
  const narrow = useNarrowViewport();
  const [filters, setFilters] = useState(false);
  const showSkeleton = usePageLoading(model.moving);
  function getSource(): 'Work.ua' | 'Robota.ua' | 'Все источники' {
    switch (model.state.source) {
      case 'work':
        return 'Work.ua';
      case 'robotaua':
        return 'Robota.ua';
      default:
        return 'Все источники';
    }
  }

  const source = getSource();
  const status =
    model.state.statuses.map((s) => RESUME_STATUS_LABELS[s]).join(', ') ||
    'Все статусы';
  function getState(): CarouselState {
    if (model.end) {
      return 'end';
    }
    if (model.loading) {
      return 'loading';
    }
    if (model.issue) {
      return 'error';
    }
    if (model.page?.count === 0 && !card.candidate) {
      return 'empty';
    }
    if (card.candidate) {
      return 'ready';
    }
    return 'loading';
  }

  const state: CarouselState = getState();
  const count = model.end ? 0 : model.page?.count;
  const header = (
    <CarouselHeader
      source={source}
      status={status}
      count={count}
      state={state}
      onList={model.toList}
      onFilter={() => setFilters(true)}
    />
  );
  const candidate = card.candidate;
  const selectedCity =
    model.cities.find((c) => c.code === model.state.city)?.label ??
    'Выбранный город';
  function getResultAction() {
    switch (state) {
      case 'end':
        return model.toList;
      case 'empty':
        return () => setFilters(true);
      default:
        return model.retry;
    }
  }

  return (
    <>
      {state === 'ready' && candidate ? (
        <CandidateCard
          key={candidate.id}
          loadingNext={model.moving}
          showSkeleton={showSkeleton}
          variant="carousel"
          header={header}
          context={`Источник ${source}, статус ${status}${model.state.city ? `, город ${selectedCity}` : ''}`}
          footer={
            <>
              {narrow && card.hasFeedback && (
                <div className={`crm-element crm-layout ${styles.feedback}`}>
                  <CandidateCardFeedback model={card} />
                </div>
              )}
              <CarouselNavigation
                position={model.position}
                count={count ?? 0}
                onPrevious={model.previous}
                onNext={model.next}
                busy={model.moving || showSkeleton || card.saving}
              />
            </>
          }
          candidate={candidate}
          city={
            model.cities.find((c) => c.residenceCity === candidate.city)
              ?.label ??
            candidate.city ??
            ''
          }
          status={card.status}
          statusPending={card.statusPending}
          note={card.value}
          noteDisabled={!card.noteReady}
          saveDisabled={card.saveDisabled}
          saving={card.saving}
          onStatus={card.onStatus}
          onNote={card.onNote}
          onSave={() => void model.save().catch(() => {})}
          onCopy={() => void card.copy()}
          onContact={card.contact}
          onBack={model.toList}
          reminderVisible={card.reminderVisible}
          reminderOpen={card.reminderOpen}
          reminderPending={card.reminderPending}
          reminderScheduledLabel={card.reminderScheduledLabel}
          onOpenReminder={card.openReminder}
          onCloseReminder={card.closeReminder}
          onScheduleReminder={card.scheduleCallbackReminder}
          feedback={
            !narrow && card.hasFeedback ? (
              <CandidateCardFeedback model={card} />
            ) : undefined
          }
        />
      ) : (
        <CarouselResult
          state={state === 'ready' ? 'loading' : state}
          header={header}
          issue={model.issue}
          onAction={getResultAction()}
        />
      )}
      {filters && (
        <CandidateFilters
          state={model.state}
          cities={model.cities}
          onClose={() => setFilters(false)}
          onApply={(value) => {
            setFilters(false);
            model.filter(value);
          }}
        />
      )}
      <CandidateClearDialog model={card} onCleared={model.onCleared} />
    </>
  );
}
