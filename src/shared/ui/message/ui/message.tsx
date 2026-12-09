import { Text } from '@/shared/ui/typography';
import type { FC, ReactNode } from 'react';
import { XIcon } from '@phosphor-icons/react';
import styles from './message.module.scss';

export interface MessageProps {
    tone: 'success' | 'warning' | 'danger';
    title: string;
    text?: string;
    onClose?: () => void;
    appearance?: 'toast' | 'inline';
    icon?: ReactNode;
    className?: string;
    action?: ReactNode;
}

export const Message: FC<MessageProps> = ({
    tone,
    title,
    text,
    onClose,
    appearance = 'toast',
    icon,
    className = '',
    action,
}: MessageProps) => {
    const classes = `${styles.message} ${styles[`message--${tone}`]} ${appearance === 'inline' ? styles['message--inline'] : ''} ${icon ? styles['message--icon'] : ''} ${className}`;

    return (
        <div
            className={`crm-element crm-layout ${classes ?? ''}`}
            role={
                tone === 'danger' || appearance === 'inline'
                    ? 'alert'
                    : 'status'
            }
        >
            {icon && (
                <span
                    className={`crm-element crm-content ${styles.message__icon}`}
                    aria-hidden="true"
                >
                    {icon}
                </span>
            )}
            <Text
                as="p"
                className={`crm-element crm-text ${styles.message__title}`}
            >
                {title}
            </Text>
            {text ? (
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles.message__text}`}
                >
                    {text}
                </Text>
            ) : null}
            {action}
            {onClose && (
                <button
                    className={`crm-element crm-action crm-control ${styles.message__close}`}
                    aria-label="Закрыть уведомление"
                    type="button"
                    onClick={onClose}
                >
                    <XIcon className="crm-element crm-icon" size={20} />
                </button>
            )}
        </div>
    );
};
