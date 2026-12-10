import {
    useId,
    type ButtonHTMLAttributes,
    type FC,
    type ReactNode,
} from 'react';
import styles from './button.module.scss';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant: 'primary' | 'secondary' | 'danger' | 'dangerSoft';
    size?: 'action' | 'control' | 'compact';
    pending?: boolean;
    pendingLabel?: string;
    children: ReactNode;
    icon?: ReactNode;
    iconPosition?: 'start' | 'end';
    className?: string;
    disabled?: boolean;
    type?: 'button' | 'submit' | 'reset';
    onClick?: () => void;
}

export const Button: FC<ButtonProps> = ({
    variant,
    children,
    icon,
    iconPosition = 'start',
    className,
    disabled = false,
    pending = false,
    pendingLabel,
    size = 'action',
    type = 'button',
    onClick,
    ...props
}: ButtonProps) => {
    const contentId = useId();
    const buttonClassName = [
        styles.button,
        styles[`button--${variant}`],
        styles[`button--${size}`],
        className,
    ]
        .filter((item) => item !== undefined && item !== '')
        .join(' ');

    return (
        <button
            {...props}
            aria-labelledby={
                props['aria-labelledby'] ??
                (pending && !props['aria-label'] ? contentId : undefined)
            }
            className={`crm-element crm-action crm-control ${buttonClassName ?? ''}`}
            type={type}
            disabled={disabled || pending}
            aria-busy={pending || undefined}
            onClick={(event) => {
                const arrow = event.currentTarget.querySelector(
                    '[data-refresh-icon]',
                )?.parentElement;
                if (
                    arrow &&
                    !window.matchMedia('(prefers-reduced-motion: reduce)')
                        .matches
                ) {
                    arrow
                        .getAnimations()
                        .forEach((animation) => animation.cancel());
                    arrow.animate(
                        [
                            { transform: 'rotate(0deg)' },
                            { transform: 'rotate(360deg)' },
                        ],
                        {
                            duration: 450,
                            easing: 'ease-in-out',
                        },
                    );
                }
                onClick?.();
            }}
        >
            <span
                id={contentId}
                className={`crm-element crm-content ${styles.button__content}`}
                style={
                    pending && !pendingLabel
                        ? { visibility: 'hidden' }
                        : undefined
                }
            >
                {icon && iconPosition === 'start' ? (
                    <span
                        aria-hidden="true"
                        className={`crm-element crm-content ${styles.button__icon}`}
                    >
                        {icon}
                    </span>
                ) : null}
                <span
                    className={`crm-element crm-content ${styles.button__label}`}
                >
                    {pending && pendingLabel ? pendingLabel : children}
                </span>
                {icon && iconPosition === 'end' ? (
                    <span
                        aria-hidden="true"
                        className={`crm-element crm-content ${styles.button__icon}`}
                    >
                        {icon}
                    </span>
                ) : null}
            </span>
            {pending && !pendingLabel && (
                <span
                    aria-hidden="true"
                    className={`crm-element crm-content ${styles.button__spinner}`}
                />
            )}
        </button>
    );
};
