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
                <svg
                    aria-hidden="true"
                    focusable="false"
                    viewBox="0 0 24 24"
                    className={`crm-element crm-icon ${styles.button__spinner}`}
                >
                    <path
                        className="crm-element"
                        d="M24 12C24 14.3734 23.2962 16.6935 21.9776 18.6668C20.6591 20.6402 18.7849 22.1783 16.5922 23.0866C14.3995 23.9948 11.9867 24.2324 9.65892 23.7694C7.33115 23.3064 5.19295 22.1635 3.51472 20.4853C1.83649 18.8071 0.693605 16.6689 0.230582 14.3411C-0.232441 12.0133 0.00519943 9.60051 0.913451 7.4078C1.8217 5.21509 3.35977 3.34094 5.33316 2.02236C7.30655 0.703788 9.62663 -2.83022e-08 12 0V2.88C10.1962 2.88 8.43298 3.41488 6.9332 4.417C5.43343 5.41912 4.2645 6.84346 3.57422 8.50993C2.88395 10.1764 2.70335 12.0101 3.05524 13.7792C3.40714 15.5483 4.27574 17.1734 5.55119 18.4488C6.82665 19.7243 8.45168 20.5929 10.2208 20.9448C11.9899 21.2967 13.8236 21.1161 15.4901 20.4258C17.1565 19.7355 18.5809 18.5666 19.583 17.0668C20.5851 15.567 21.12 13.8038 21.12 12H24Z"
                    />
                </svg>
            )}
        </button>
    );
};
