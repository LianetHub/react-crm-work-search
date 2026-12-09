import { Text } from '@/shared/ui/typography';
import type { FC, ReactNode } from 'react';
import { Button } from '@/shared/ui/button';
import styles from './result-state.module.scss';

export interface ResultStateProps {
    icon?: ReactNode;
    title: string;
    text?: string;
    actionLabel?: string;
    actionIcon?: ReactNode;
    actionIconPosition?: 'start' | 'end';
    onAction?: () => void;
    compact?: boolean;
}

export const ResultState: FC<ResultStateProps> = ({
    icon,
    title,
    text,
    actionLabel,
    actionIcon,
    actionIconPosition = 'start',
    onAction,
    compact = false,
}: ResultStateProps) => {
    return (
        <div
            className={`crm-element crm-layout ${styles['result-state']} ${compact ? styles['result-state--compact'] : ''}`}
        >
            {icon ? (
                <span
                    className={`crm-element crm-content ${styles['result-state__icon']}`}
                >
                    {icon}
                </span>
            ) : null}
            <Text
                as="p"
                className={`crm-element crm-text ${styles['result-state__title']}`}
            >
                {title}
            </Text>
            {text ? (
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles['result-state__text']}`}
                >
                    {text}
                </Text>
            ) : null}
            {actionLabel && onAction ? (
                <Button
                    variant="primary"
                    className={styles['result-state__action']}
                    icon={actionIcon}
                    iconPosition={actionIconPosition}
                    onClick={onAction}
                >
                    {actionLabel}
                </Button>
            ) : null}
        </div>
    );
};
