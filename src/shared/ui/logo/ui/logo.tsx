import type { FC } from 'react';
import styles from './logo.module.scss';

export interface LogoProps {
    variant?: 'default' | 'large' | 'sidebar' | 'wordmark';
    compact?: boolean;
    className?: string;
}

const BRAND_NAME = 'CRM / Резюме';

export const Logo: FC<LogoProps> = ({
    variant = 'default',
    compact = false,
    className = '',
}) => {
    const variantClass =
        variant === 'default' ? '' : styles[`logo--${variant}`];

    return (
        <span
            className={`crm-element crm-logo ${styles.logo} ${variantClass} ${className}`}
            role="img"
            aria-label={BRAND_NAME}
        >
            {variant !== 'wordmark' && (
                <span
                    className={`crm-element crm-content ${styles.logo__mark}`}
                    aria-hidden="true"
                >
                    //
                </span>
            )}
            {!compact && (
                <span
                    className={`crm-element crm-content ${styles.logo__name}`}
                    aria-hidden="true"
                >
                    {BRAND_NAME}
                </span>
            )}
        </span>
    );
};
