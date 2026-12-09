import type { FC } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import type { ButtonProps } from './button';
import styles from './button.module.scss';

interface ButtonLinkProps extends LinkProps {
    variant: ButtonProps['variant'];
}

export const ButtonLink: FC<ButtonLinkProps> = ({
    variant,
    children,
    className = '',
    ...props
}) => (
    <Link
        {...props}
        className={`crm-element crm-action crm-control ${styles.button} ${styles[`button--${variant}`]} ${className}`}
    >
        <span className={`crm-element crm-content ${styles.button__content}`}>
            <span className={`crm-element crm-content ${styles.button__label}`}>
                {children}
            </span>
        </span>
    </Link>
);
