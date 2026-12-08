import { ArrowClockwise, CalendarBlank } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { SkeletonBar } from '@/shared/ui/skeleton';
import { ResultState } from '@/shared/ui/result-state';
import type { Source } from '@/shared/api/contracts';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import styles from './subscriptions.module.scss';
export interface SubscriptionCardView {
  source: Source;
  label: string;
  tone: 'success' | 'warning';
  date: string;
  access: string;
  features: string[];
  action: string;
  primary: boolean;
  history?: boolean;
  actionKind?: 'contact' | 'candidates';
}
export interface SubscriptionSummaryView {
  label: string;
  detail: string;
  hint: string;
  history?: boolean;
}
export type SubscriptionViewState =
  | 'ready'
  | 'loading'
  | 'error'
  | 'none'
  | 'expired'
  | 'unavailable';
interface Props {
  state: SubscriptionViewState;
  cards: SubscriptionCardView[];
  summary: SubscriptionSummaryView;
  warning?: { title: string; text: string };
  warnings?: { title: string; text: string }[];
  onAction: (source: Source) => void;
  onRetry: () => void;
  onContact: () => void;
}
export function SubscriptionsView({
  state,
  cards,
  summary,
  warning,
  warnings,
  onAction,
  onRetry,
  onContact,
}: Props) {
  const narrow = useNarrowViewport();
  const messages = {
    error: [
      'Не удалось загрузить подписки',
      'Попробуйте ещё раз. Вы останетесь в текущем разделе.',
      'Повторить загрузку',
    ],
    none: [
      'Нет активных подписок',
      'Для доступа к резюме Work.ua или Robota.ua свяжитесь с администратором.',
      'Связаться с администратором',
    ],
    expired: [
      'Срок подписки закончился',
      'Подписки Work.ua и Robota.ua закончились. Для восстановления доступа свяжитесь с администратором.',
      'Продлить подписку',
    ],
    unavailable: [
      'Подписки пока недоступны на сервере',
      'Сведения о сроках и доступе не получены.',
      'Повторить загрузку',
    ],
  };
  return (
    <section
      className={`crm-element crm-section ${styles.page}`}
      data-subscriptions
    >
      <header className="crm-element crm-header">
        <h1 className={`crm-element crm-title ${styles.headingTitle}`}>
          Мои подписки
        </h1>
        <p className={`crm-element crm-text ${styles.headingText}`}>
          Доступ к источникам и сроки действия
        </p>
      </header>
      {state === 'loading' ? (
        <SubscriptionLoading />
      ) : state !== 'ready' ? (
        <div
          className={`crm-element crm-layout ${styles.result} ${state === 'error' || state === 'unavailable' ? styles.error : ''}`}
        >
          <ResultState
            title={messages[state][0]!}
            text={
              narrow && state === 'expired'
                ? 'Подписки закончились. Для восстановления доступа свяжитесь с администратором.'
                : messages[state][1]
            }
            actionLabel={messages[state][2]}
            actionIcon={
              !narrow && (state === 'error' || state === 'unavailable') ? (
                <ArrowClockwise
                  className="crm-element crm-icon"
                  data-refresh-icon
                  size={20}
                />
              ) : undefined
            }
            onAction={
              state === 'error' || state === 'unavailable' ? onRetry : onContact
            }
          />
        </div>
      ) : (
        <>
          {(warnings ?? (warning ? [warning] : [])).map((item, i) => (
            <aside
              key={i}
              className={`crm-element crm-aside ${styles.warning}`}
            >
              <strong
                className={`crm-element crm-emphasis ${styles.warningTitle}`}
              >
                {item.title}
              </strong>
              <p className={`crm-element crm-text ${styles.warningText}`}>
                {item.text}
              </p>
            </aside>
          ))}
          <div className={`crm-element crm-layout ${styles.cards}`}>
            {cards.map((card) => (
              <article
                key={card.source}
                className={`crm-element crm-card ${styles.card}`}
                aria-label={card.source === 'work' ? 'Work.ua' : 'Robota.ua'}
              >
                <div className={`crm-element crm-layout ${styles.cardHeader}`}>
                  <h2
                    className={`crm-element crm-section-title ${styles.cardTitle}`}
                  >
                    {card.source === 'work' ? 'Work.ua' : 'Robota.ua'}
                  </h2>
                  <div className={`crm-element crm-layout ${styles.badgeWrap}`}>
                    <Badge
                      className={`${styles.subscriptionBadge} ${card.tone === 'warning' ? styles.subscriptionBadgeWarning : ''}`}
                      variant="tag"
                      tone={card.tone}
                      label={card.label}
                    />
                  </div>
                </div>
                {card.date && (
                  <>
                    <p className={`crm-element crm-text ${styles.date}`}>
                      <span className={styles.dateCaption}>
                        Дата окончания подписки:
                      </span>
                      <span className={styles.dateValue}>
                        <CalendarBlank
                          className={`crm-element crm-icon ${styles.dateIcon}`}
                          size={20}
                          aria-hidden="true"
                        />
                        {card.date}
                      </span>
                    </p>
                    <hr
                      className={`crm-element crm-divider ${styles.divider}`}
                    />
                  </>
                )}
                <h3
                  className={`crm-element crm-subheading ${styles.accessTitle}`}
                >
                  {card.access}
                </h3>
                <p className={`crm-element crm-text ${styles.features}`}>
                  {card.features.map((line, i) => (
                    <span
                      className={`crm-element crm-content ${styles.featureLine}`}
                      key={i}
                    >
                      {line}
                    </span>
                  ))}
                </p>
                <Button
                  className={card.primary ? styles.primary : styles.secondary}
                  variant={card.primary ? 'primary' : 'secondary'}
                  onClick={() => onAction(card.source)}
                >
                  {card.action}
                </Button>
              </article>
            ))}
          </div>
          <section className={`crm-element crm-section ${styles.summary}`}>
            <h2
              className={`crm-element crm-section-title ${styles.summaryTitle}`}
            >
              Общая база резюме
            </h2>
            <div className={`crm-element crm-layout ${styles.summaryAccess}`}>
              {narrow ? (
                <strong
                  className={`crm-element crm-emphasis ${styles.summaryLabel}`}
                >
                  {summary.label}
                </strong>
              ) : (
                <div className={`crm-element crm-layout ${styles.badgeWrap}`}>
                  <Badge
                    className={styles.subscriptionBadge}
                    variant="tag"
                    tone="success"
                    label={summary.label}
                  />
                </div>
              )}
              <p className={`crm-element crm-text ${styles.summaryDetail}`}>
                {summary.detail}
              </p>
            </div>
            <p className={`crm-element crm-text ${styles.summaryHint}`}>
              {summary.hint}
            </p>
          </section>
        </>
      )}
    </section>
  );
}

function SubscriptionLoading() {
  return (
    <>
      <div
        className={`crm-element crm-layout ${styles.cards}`}
        aria-busy="true"
        aria-label="Загрузка подписок"
      >
        {['Work.ua', 'Robota.ua'].map((source) => (
          <article
            key={source}
            className={`crm-element crm-card ${styles.card}`}
          >
            <div className={`crm-element crm-layout ${styles.cardHeader}`}>
              <h2
                className={`crm-element crm-section-title ${styles.cardTitle}`}
              >
                {source}
              </h2>
              <SkeletonBar height={32} width={112} />
            </div>
            <SkeletonBar height={28} />
            <SkeletonBar height={20} />
            <SkeletonBar height={20} />
            <SkeletonBar height={44} width="100%" />
          </article>
        ))}
      </div>
      <section
        className={`crm-element crm-section ${styles.summary}`}
        aria-busy="true"
      >
        <h2 className={`crm-element crm-section-title ${styles.summaryTitle}`}>
          Ваш доступ к базе
        </h2>
        <SkeletonBar height={24} />
        <SkeletonBar height={20} />
      </section>
    </>
  );
}
