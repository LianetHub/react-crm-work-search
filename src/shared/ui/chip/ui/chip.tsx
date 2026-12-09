import type { FC } from 'react';
import styles from './chip.module.scss';

export interface ChipProps {
    label: string;
    isSelected: boolean;
    count?: number;
    appearance?: 'pill' | 'filter' | 'status';
    disabled?: boolean;
    onClick: () => void;
}

export const Chip: FC<ChipProps> = ({
    label,
    isSelected,
    count,
    onClick,
    appearance = 'pill',
    disabled = false,
}: ChipProps) => {
    const className = [
        styles.chip,
        styles[`chip--${appearance}`],
        isSelected ? styles['chip--selected'] : '',
    ].join(' ');

    return (
        <button
            className={`crm-element crm-action crm-control ${className ?? ''}`}
            type="button"
            aria-pressed={isSelected}
            disabled={disabled}
            onClick={onClick}
        >
            {label}
            {count !== undefined ? (
                <span
                    className={`crm-element crm-content ${styles.chip__count}`}
                >
                    {count}
                </span>
            ) : null}
        </button>
    );
};
