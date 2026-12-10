import type { ButtonHTMLAttributes } from 'react';
import styles from './switch.module.scss';

export interface SwitchProps extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'onChange'
> {
    checked: boolean;
    label: string;
    onChange: (checked: boolean) => void;
}
export function Switch({
    checked,
    label,
    onChange,
    className = '',
    ...props
}: SwitchProps) {
    return (
        <button
            {...props}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            className={`crm-element crm-action crm-control ${styles.switch} ${className}`}
            onClick={() => onChange(!checked)}
        >
            <span className="crm-element crm-content" />
        </button>
    );
}
