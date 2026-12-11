import { Text } from '@/shared/ui/typography';
import type { FC } from 'react';
import { ArrowLeftIcon, ArrowRightIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import {
    getStatusBadgeLabel,
    getPositionText,
} from '../model/moderation-view-state';
import type { ReviewState } from '../model/types';
import type { ModerationReview } from '@/shared/api/contracts';
import styles from './moderation.module.scss';

interface ModerationNavigationProps {
    state: ReviewState;
    review: ModerationReview | undefined;
    processed: boolean;
    busy: boolean;
    onBack: () => void;
    onNext: () => void;
    moving?: boolean;
}

export const ModerationNavigation: FC<ModerationNavigationProps> = ({
    state,
    review,
    processed,
    busy,
    onBack,
    onNext,
    moving,
}) => {
    const badgeLabel = getStatusBadgeLabel(state, processed, review?.skipped);

    const positionText = getPositionText(
        processed,
        review?.position,
        review?.total,
        review !== undefined,
    );

    return (
        <div className={`crm-element crm-layout ${styles.navigation}`}>
            <Button
                variant="secondary"
                icon={
                    <ArrowLeftIcon className="crm-element crm-icon" size={20} />
                }
                disabled={busy}
                onClick={onBack}
            >
                К очереди
            </Button>
            <Button
                variant="secondary"
                disabled={busy}
                pending={moving}
                icon={
                    <ArrowRightIcon
                        className="crm-element crm-icon"
                        size={20}
                    />
                }
                iconPosition="end"
                onClick={onNext}
            >
                Следующее резюме
            </Button>
            <div className="crm-element crm-layout">
                <Badge variant="tag" tone="warning" label={badgeLabel} />
                <Text as="p" className="crm-element crm-text">
                    {positionText}
                </Text>
            </div>
        </div>
    );
};
