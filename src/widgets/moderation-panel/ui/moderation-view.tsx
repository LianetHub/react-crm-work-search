import type { FC } from 'react';
import { ArrowClockwiseIcon, ArrowRightIcon } from '@phosphor-icons/react';
import { ResultState } from '@/shared/ui/result-state';
import { sourceLabel } from '@/features/queue';
import {
    getModerationViewState,
    getResultStateAction,
    getResultStateButtonConfig,
} from '../model/moderation-view-state';
import { getModerationMessage } from '../model/moderation-messages';
import type { ModerationViewProps } from '../model/types';
import { ModerationHeader } from './moderation-header';
import { ModerationNavigation } from './moderation-navigation';
import { ModerationLoading } from './moderation-loading';
import { CandidateProfile } from './candidate-profile';
import { ModerationDecision } from './moderation-decision';
import { ModerationStatus } from './moderation-status';
import styles from './moderation.module.scss';

export const ModerationView: FC<ModerationViewProps> = (props) => {
    const {
        state,
        review,
        phone,
        onPhone,
        arrival,
        actionTime,
        error,
        onBack,
        onRetry,
        onNext,
        onApprove,
        onReject,
        onSkip,
    } = props;

    const {
        busy: decisionBusy,
        processed,
        hasContent,
        name,
    } = getModerationViewState(state, review);

    const busy = decisionBusy || Boolean(props.moving);
    const candidate = review?.candidate;
    const source = candidate ? sourceLabel(candidate.source) : undefined;

    const ACTION_HANDLERS = { next: onNext, back: onBack, retry: onRetry };

    const renderContent = () => {
        if (state === 'loading') {
            return <ModerationLoading />;
        }

        if (!hasContent) {
            const message = getModerationMessage(state);
            const buttonConfig = getResultStateButtonConfig(state, processed);
            const actionKey = getResultStateAction(state, processed);

            function getActionIcon() {
                switch (buttonConfig.actionIcon) {
                    case 'arrow':
                        return (
                            <ArrowRightIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        );
                    case 'refresh':
                        return (
                            <ArrowClockwiseIcon
                                className="crm-element crm-icon"
                                data-refresh-icon
                                size={20}
                            />
                        );
                    default:
                        return undefined;
                }
            }

            const actionIcon = getActionIcon();

            return (
                <ResultState
                    title={message.title}
                    text={message.text}
                    actionLabel={buttonConfig.actionLabel}
                    actionIcon={actionIcon}
                    actionIconPosition={buttonConfig.actionIconPosition}
                    onAction={ACTION_HANDLERS[actionKey]}
                />
            );
        }

        return (
            <div className={`crm-element crm-layout ${styles.columns}`}>
                <CandidateProfile review={review!} arrival={arrival} />
                <ModerationDecision
                    state={state}
                    review={review!}
                    phone={phone}
                    gender={props.gender}
                    photo={props.photo}
                    onGender={props.onGender}
                    onPhoto={props.onPhoto}
                    onEdit={props.onEdit}
                    onPhone={onPhone}
                    actionTime={actionTime}
                    busy={
                        busy ||
                        Boolean(props.decisionComplete) ||
                        Boolean(props.checking)
                    }
                    onApprove={onApprove}
                    onReject={onReject}
                    onSkip={onSkip}
                />
            </div>
        );
    };

    return (
        <section
            className={`crm-element crm-section ${styles.page} ${busy ? styles.busy : ''}`}
            data-moderation
        >
            <ModerationHeader
                skipped={review?.skipped}
                source={source}
                name={name}
            />
            <ModerationNavigation
                state={state}
                review={review}
                processed={processed || Boolean(props.decisionComplete)}
                busy={busy}
                onBack={onBack}
                onNext={onNext}
                moving={props.moving}
            />
            {renderContent()}
            <ModerationStatus state={state} error={error} />
        </section>
    );
};
