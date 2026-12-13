import { Text, Title } from '@/shared/ui/typography';
import type { FC } from 'react';
import { ArrowClockwiseIcon, CheckIcon, XIcon } from '@phosphor-icons/react';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import type { ModerationReview } from '@/shared/api/contracts';
import { eventLabel } from '@/shared/api/activity';
import { formatModerationDate } from '../model/moderation-formatters';
import { ResumeFields } from '@/features/queue';
import type { ModerationViewProps, ReviewState } from '../model/types';
import styles from './moderation.module.scss';

interface ModerationDecisionProps extends Pick<
    ModerationViewProps,
    'gender' | 'onGender' | 'photo' | 'onPhoto' | 'onEdit'
> {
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
    gender,
    onGender,
    photo,
    onPhoto,
    onEdit,
    actionTime,
    busy,
    onApprove,
    onReject,
    onSkip,
}) => {
    const narrow = useNarrowViewport();

    const approveIcon =
        state === 'saveerror' ? (
            <ArrowClockwiseIcon
                className="crm-element crm-icon"
                data-refresh-icon
                size={20}
            />
        ) : (
            <CheckIcon className="crm-element crm-icon" size={20} />
        );

    const approveLabel =
        state === 'saveerror' ? 'Повторить одобрение' : 'Одобрить резюме';

    const skipLabel = state === 'skiperror' ? 'Повторить удаление' : 'Удалить';

    const lastActionTime =
        actionTime ??
        (review.lastAction
            ? formatModerationDate(review.lastAction.occurredAt)
            : '');

    return (
        <aside
            className={`crm-element crm-aside ${styles.decision}`}
            aria-label="Решение администратора"
        >
            <Title as="h3" className="crm-element crm-subheading">
                Решение администратора
            </Title>
            <Button variant="secondary" disabled={busy} onClick={onEdit}>
                Редактировать резюме
            </Button>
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
                    <Text as="small" className="crm-element crm-metadata">
                        Добавьте и проверьте номер перед публикацией резюме в
                        клиентской базе.
                    </Text>
                )}
            </div>
            <ResumeFields
                id="approve-gender"
                gender={gender}
                onGender={onGender}
                photo={photo}
                onPhoto={onPhoto}
                disabled={busy}
            />{' '}
            <Button
                className={styles.approve}
                variant="primary"
                icon={approveIcon}
                pending={state === 'saving'}
                pendingLabel={narrow ? 'Сохраняем решение' : undefined}
                disabled={busy}
                onClick={onApprove}
            >
                {approveLabel}
            </Button>
            <div className={`crm-element crm-layout ${styles.otherActions}`}>
                <Button
                    variant="dangerSoft"
                    disabled={busy}
                    icon={<XIcon className="crm-element crm-icon" size={20} />}
                    onClick={onReject}
                >
                    Отклонить
                </Button>
                <Button
                    variant="secondary"
                    pending={state === 'skipping'}
                    disabled={busy}
                    onClick={onSkip}
                >
                    {skipLabel}
                </Button>
            </div>
            {review.lastAction && (
                <>
                    <hr className="crm-element crm-divider" />
                    <Title as="h4" className="crm-element crm-detail-heading">
                        Последнее действие
                    </Title>
                    <Text
                        as="p"
                        className={`crm-element crm-text ${styles.lastAction}`}
                    >
                        {lastActionTime}
                        {review.lastAction.actor
                            ? `, ${review.lastAction.actor}`
                            : ''}
                        <br className="crm-element crm-line-break" />
                        {eventLabel(review.lastAction.event)}
                    </Text>
                </>
            )}
        </aside>
    );
};
