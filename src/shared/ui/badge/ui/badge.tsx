import type { CSSProperties, FC } from 'react';
import styles from './badge.module.scss';

export interface BadgeProps {
    label: string;
    variant?: 'legacy' | 'tag' | 'counter';
    tone?: 'muted' | 'accent' | 'success' | 'warning' | 'danger';
    style?: CSSProperties;
    className?: string;
}

export const Badge: FC<BadgeProps> = ({
    label,
    variant = 'legacy',
    tone = 'muted',
    style,
    className = '',
}: BadgeProps) => {
    return (
        <span
            style={style}
            className={`crm-element crm-content ${styles.badge} ${styles[`badge--${variant}`]} ${styles[`badge--${tone}`]} ${className}`}
        >
            {label}
        </span>
    );
};
