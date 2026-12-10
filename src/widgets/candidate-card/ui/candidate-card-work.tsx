import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { CandidateStatus, CallbackReminder } from '@/features/candidates';
import { CandidateCardNote } from './candidate-card-note';
import type { CandidateCardProps, CandidateCardView } from '../model';
import styles from './candidate-card.module.scss';

interface CandidateCardWorkProps extends Pick<
    CandidateCardProps,
    | 'candidate'
    | 'status'
    | 'statusPending'
    | 'onStatus'
    | 'saveDisabled'
    | 'reminderVisible'
    | 'reminderOpen'
    | 'reminderPending'
    | 'reminderScheduledLabel'
    | 'reminderError'
    | 'onRetryReminder'
    | 'onOpenReminder'
    | 'onCloseReminder'
    | 'onScheduleReminder'
    | 'context'
    | 'feedback'
    | 'note'
    | 'onNote'
    | 'noteDisabled'
    | 'saving'
    | 'onSave'
> {
    view: CandidateCardView;
}

export const CandidateCardWork: FC<CandidateCardWorkProps> = (props) => {
    const {
        candidate,
        status,
        statusPending,
        onStatus,
        reminderVisible = false,
        reminderOpen = false,
        reminderPending = false,
        reminderScheduledLabel,
        reminderError,
        onRetryReminder,
        onOpenReminder,
        onCloseReminder,
        onScheduleReminder,
        context,
        feedback,
        view,
    } = props;

    return (
        <aside
            className={`crm-element crm-aside ${styles.work}`}
            aria-label="Работа с кандидатом"
        >
            <Title as="h3" className="crm-element crm-subheading">
                {view.workTitle}
            </Title>
            <div className={`crm-element crm-layout ${styles.status}`}>
                <CandidateStatus
                    id={candidate.id}
                    label={view.statusLabel}
                    status={status}
                    pending={statusPending}
                    onChange={onStatus}
                />
            </div>
            {reminderVisible &&
                onOpenReminder &&
                onCloseReminder &&
                onScheduleReminder && (
                    <CallbackReminder
                        open={reminderOpen}
                        pending={reminderPending}
                        loadError={reminderError}
                        onRetry={onRetryReminder}
                        scheduledLabel={reminderScheduledLabel}
                        onOpen={onOpenReminder}
                        onClose={onCloseReminder}
                        onSchedule={onScheduleReminder}
                    />
                )}
            <CandidateCardNote {...props} />
            {view.carousel && (
                <>
                    <Text
                        as="p"
                        className={`crm-element crm-text ${styles.saveHint}`}
                    >
                        Сохраните выбранный статус и заметку, чтобы перейти к
                        следующему кандидату.
                    </Text>
                    {view.desktopCarousel && (
                        <div
                            className={`crm-element crm-layout ${styles.selection}`}
                        >
                            <Text
                                as="strong"
                                className="crm-element crm-emphasis"
                            >
                                Текущая выборка
                            </Text>
                            <Text as="p" className="crm-element crm-text">
                                {context}
                            </Text>
                        </div>
                    )}
                </>
            )}
            {feedback && (
                <div className={`crm-element crm-layout ${styles.feedback}`}>
                    {feedback}
                </div>
            )}
        </aside>
    );
};
