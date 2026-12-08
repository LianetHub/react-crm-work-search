import { Text, Title } from '@/shared/ui/typography';
import { ArrowClockwiseIcon, CalendarBlankIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { SkeletonBar } from '@/shared/ui/skeleton';
import { ResultState } from '@/shared/ui/result-state';
import type { Source } from '@/shared/api/contracts';
import { useNarrowViewport } from '@/shared/lib/hooks';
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
        <Title
          as="h1"
          className={`crm-element crm-title ${styles.headingTitle}`}
        >
          Мои подписки
        </Title>
        <Text as="p" className={`crm-element crm-text ${styles.headingText}`}>
          Доступ к источникам и сроки действия
        </Text>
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
                <ArrowClockwiseIcon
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
              <Text
                as="strong"
                className={`crm-element crm-emphasis ${styles.warningTitle}`}
              >
                {item.title}
              </Text>
              <Text
                as="p"
                className={`crm-element crm-text ${styles.warningText}`}
              >
                {item.text}
              </Text>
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
                  <Title
                    as="h2"
                    className={`crm-element crm-section-title ${styles.cardTitle}`}
                  >
                    {card.source === 'work' ? 'Work.ua' : 'Robota.ua'}
                  </Title>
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
                    <Text
                      as="p"
                      className={`crm-element crm-text ${styles.date}`}
                    >
                      <span className={styles.dateCaption}>
                        Дата окончания подписки:
                      </span>
                      <span className={styles.dateValue}>
                        <CalendarBlankIcon
                          className={`crm-element crm-icon ${styles.dateIcon}`}
                          size={20}
                          aria-hidden="true"
                        />
                        {card.date}
                      </span>
                    </Text>
                    <hr
                      className={`crm-element crm-divider ${styles.divider}`}
                    />
                  </>
                )}
                <Title
                  as="h3"
                  className={`crm-element crm-subheading ${styles.accessTitle}`}
                >
                  {card.access}
                </Title>
                <Text
                  as="p"
                  className={`crm-element crm-text ${styles.features}`}
                >
                  {card.features.map((line, i) => (
                    <span
                      className={`crm-element crm-content ${styles.featureLine}`}
                      key={i}
                    >
                      {line}
                    </span>
                  ))}
                </Text>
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
            <Title
              as="h2"
              className={`crm-element crm-section-title ${styles.summaryTitle}`}
            >
              Общая база резюме
            </Title>
            <div className={`crm-element crm-layout ${styles.summaryAccess}`}>
              {narrow ? (
                <Text
                  as="strong"
                  className={`crm-element crm-emphasis ${styles.summaryLabel}`}
                >
                  {summary.label}
                </Text>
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
              <Text
                as="p"
                className={`crm-element crm-text ${styles.summaryDetail}`}
              >
                {summary.detail}
              </Text>
            </div>
            <Text
              as="p"
              className={`crm-element crm-text ${styles.summaryHint}`}
            >
              {summary.hint}
            </Text>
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
              <Title
                as="h2"
                className={`crm-element crm-section-title ${styles.cardTitle}`}
              >
                {source}
              </Title>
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
        <Title
          as="h2"
          className={`crm-element crm-section-title ${styles.summaryTitle}`}
        >
          Ваш доступ к базе
        </Title>
        <SkeletonBar height={24} />
        <SkeletonBar height={20} />
      </section>
    </>
  );
}
