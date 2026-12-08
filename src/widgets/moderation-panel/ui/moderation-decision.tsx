import type { FC } from 'react';
import { ArrowClockwise, ArrowRight, Check, X } from '@phosphor-icons/react';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import type { ModerationReview } from '@/shared/api/contracts';
import { ACTION_LABELS } from '../model/moderation-messages';
import { formatModerationDate } from '../model/moderation-formatters';
import type { ReviewState } from '../model/types';
import styles from './moderation.module.scss';

interface ModerationDecisionProps {
  state: ReviewState;
  review: ModerationReview;
  phone: string;
  onPhone: (value: string) => void;
  actionTime: string | undefined;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
  onSkip: () => void;
}

export const ModerationDecision: FC<ModerationDecisionProps> = ({
  state,
  review,
  phone,
  onPhone,
  actionTime,
  busy,
  onApprove,
  onReject,
  onSkip,
}) => {
  const narrow = useNarrowViewport();

  const approveIcon =
    state === 'saveerror' ? (
      <ArrowClockwise
        className="crm-element crm-icon"
        data-refresh-icon
        size={20}
      />
    ) : (
      <Check className="crm-element crm-icon" size={20} />
    );

  const approveLabel =
    state === 'saveerror' ? 'Повторить одобрение' : 'Одобрить резюме';

  const skipLabel = state === 'skiperror' ? 'Повторить' : 'Пропустить';

  const lastActionTime =
    actionTime ??
    (review.lastAction
      ? formatModerationDate(review.lastAction.occurredAt)
      : '');

  const lastActionLabel = review.lastAction
    ? (ACTION_LABELS[review.lastAction.event] ?? review.lastAction.event)
    : 'Данные о последнем действии недоступны';

  return (
    <aside
      className={`crm-element crm-aside ${styles.decision}`}
      aria-label="Решение администратора"
    >
      <h3 className="crm-element crm-subheading">Решение администратора</h3>
      <div className={`crm-element crm-layout ${styles.phone}`}>
        <TextField
          id="moderation-phone"
          type="tel"
          label="Контактный телефон"
          value={phone}
          onChange={onPhone}
          placeholder="+380 __ ___ __ __"
          autoComplete="tel"
          disabled={busy}
          error={
            state === 'invalid'
              ? 'Укажите полный номер с кодом страны'
              : undefined
          }
        />
        {state !== 'invalid' && (
          <small className="crm-element crm-metadata">
            Добавьте и проверьте номер перед публикацией резюме в клиентской
            базе.
          </small>
        )}
      </div>
      <Button
        className={styles.approve}
        variant="primary"
        icon={approveIcon}
        pending={state === 'saving'}
        pendingLabel={narrow ? 'Сохраняем решение' : undefined}
        disabled={state === 'skipping'}
        onClick={onApprove}
      >
        {approveLabel}
      </Button>
      <div className={`crm-element crm-layout ${styles.otherActions}`}>
        <Button
          variant="dangerSoft"
          disabled={busy}
          icon={<X className="crm-element crm-icon" size={20} />}
          onClick={onReject}
        >
          Отклонить
        </Button>
        <Button
          variant="secondary"
          pending={state === 'skipping'}
          disabled={state === 'saving'}
          icon={<ArrowRight className="crm-element crm-icon" size={20} />}
          iconPosition="end"
          onClick={onSkip}
        >
          {skipLabel}
        </Button>
      </div>
      <hr className="crm-element crm-divider" />
      <h4 className="crm-element crm-detail-heading">Последнее действие</h4>
      <p className={`crm-element crm-text ${styles.lastAction}`}>
        {lastActionTime}
        {review.lastAction ? `, ${review.lastAction.actor}` : ''}
        <br className="crm-element crm-line-break" />
        {lastActionLabel}
      </p>
      <p className={`crm-element crm-text ${styles.hint}`}>
        Пропуск пока недоступен. Одобрение и отправка в корзину сохраняются на
        сервере.
      </p>
    </aside>
  );
};
