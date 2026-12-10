import type { FC, KeyboardEvent, ReactNode } from 'react';
import { useSlidingIndicator } from '@/shared/ui/sliding-indicator';
import styles from './segmented.module.scss';

export interface SegmentedOption {
    value: string;
    label: string;
    icon?: ReactNode;
    count?: number;
}

export interface SegmentedProps {
    label: string;
    value: string;
    options: SegmentedOption[];
    onChange: (value: string) => void;
}

export const Segmented: FC<SegmentedProps> = ({
    label,
    value,
    options,
    onChange,
}: SegmentedProps) => {
    const { ref, indicator } = useSlidingIndicator(value);
    const selectedIndex = options.findIndex((option) => option.value === value);

    function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        const isArrow = event.key === 'ArrowRight' || event.key === 'ArrowLeft';
        if (!isArrow || options.length === 0) {
            return;
        }

        event.preventDefault();
        const index = options.findIndex((option) => option.value === value);
        const offset = event.key === 'ArrowRight' ? 1 : -1;
        const nextIndex = (index + offset + options.length) % options.length;
        const next = options[nextIndex];
        if (!next) {
            return;
        }

        onChange(next.value);
        const buttons =
            event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                'button',
            );
        buttons?.[nextIndex]?.focus();
    }

    return (
        <div
            ref={ref}
            className={`crm-element crm-layout ${styles.segmented}`}
            role="radiogroup"
            aria-label={label}
        >
            {indicator}
            {options.map((option, index) => {
                const isSelected = option.value === value;
                const tabIndex =
                    isSelected || (selectedIndex === -1 && index === 0)
                        ? 0
                        : -1;

                return (
                    <button
                        key={option.value}
                        className={`crm-element crm-action crm-control ${
                            (isSelected
                                ? `${styles.segmented__option} ${styles['segmented__option--active']}`
                                : styles.segmented__option) ?? ''
                        }`}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        tabIndex={tabIndex}
                        onClick={() => {
                            onChange(option.value);
                        }}
                        onKeyDown={handleKeyDown}
                    >
                        {option.icon ? (
                            <span
                                className={`crm-element crm-content ${styles.segmented__icon}`}
                            >
                                {option.icon}
                            </span>
                        ) : null}
                        <span
                            className={`crm-element crm-content ${styles.segmented__label}`}
                        >
                            {option.label}
                        </span>
                        {option.count !== undefined ? (
                            <span
                                className={`crm-element crm-content ${styles.segmented__count}`}
                            >
                                {option.count}
                            </span>
                        ) : null}
                    </button>
                );
            })}
        </div>
    );
};
