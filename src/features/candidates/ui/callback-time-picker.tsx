import { Text } from '@/shared/ui/typography';
import { useEffect, useRef, type FC } from 'react';
import {
    CALLBACK_TIME_MINUTE_STEP,
    normalizeCallbackTime,
    parseCallbackTime,
} from '../model/callback-reminder';
import styles from './callback-time-picker.module.scss';

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const MINUTES = Array.from(
    { length: 60 / CALLBACK_TIME_MINUTE_STEP },
    (_, index) => index * CALLBACK_TIME_MINUTE_STEP,
);

export interface CallbackTimePickerProps {
    value: string;
    disabled?: boolean;
    onChange: (value: string) => void;
}

export const CallbackTimePicker: FC<CallbackTimePickerProps> = ({
    value,
    disabled = false,
    onChange,
}) => {
    const parsed = parseCallbackTime(value) ?? { hours: 0, minutes: 0 };
    const hourRef = useRef<HTMLButtonElement>(null);
    const minuteRef = useRef<HTMLButtonElement>(null);
    const display =
        normalizeCallbackTime(parsed.hours, parsed.minutes) ?? value;

    useEffect(() => {
        hourRef.current?.scrollIntoView({ block: 'nearest' });
    }, [parsed.hours]);

    useEffect(() => {
        minuteRef.current?.scrollIntoView({ block: 'nearest' });
    }, [parsed.minutes]);

    function update(hours: number, minutes: number) {
        const next = normalizeCallbackTime(hours, minutes);
        if (next) {
            onChange(next);
        }
    }

    return (
        <div
            className={`crm-element crm-layout ${styles.picker}`}
            role="group"
            aria-label="Время перезвона"
        >
            <Text
                as="p"
                className={`crm-element crm-text ${styles.value}`}
                aria-live="polite"
            >
                {display}
            </Text>
            <div
                className={`crm-element crm-layout ${styles.labels}`}
                aria-hidden
            >
                <Text
                    as="span"
                    className={`crm-element crm-text ${styles.label}`}
                >
                    Часы
                </Text>
                <Text
                    as="span"
                    className={`crm-element crm-text ${styles.label}`}
                >
                    Минуты
                </Text>
            </div>
            <div className={`crm-element crm-layout ${styles.wheels}`}>
                <div
                    className={`crm-element crm-layout ${styles.list}`}
                    role="listbox"
                    aria-label="Часы"
                >
                    {HOURS.map((hour) => {
                        const selected = parsed.hours === hour;

                        return (
                            <button
                                key={hour}
                                ref={selected ? hourRef : undefined}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                disabled={disabled}
                                className={`crm-element crm-action crm-control ${styles.option} ${selected ? styles['option--selected'] : ''}`}
                                onClick={() => {
                                    update(hour, parsed.minutes);
                                }}
                            >
                                {String(hour).padStart(2, '0')}
                            </button>
                        );
                    })}
                </div>
                <Text
                    as="span"
                    className={`crm-element crm-text ${styles.separator}`}
                    aria-hidden
                >
                    :
                </Text>
                <div
                    className={`crm-element crm-layout ${styles.list}`}
                    role="listbox"
                    aria-label="Минуты"
                >
                    {MINUTES.map((minute) => {
                        const selected = parsed.minutes === minute;

                        return (
                            <button
                                key={minute}
                                ref={selected ? minuteRef : undefined}
                                type="button"
                                role="option"
                                aria-selected={selected}
                                disabled={disabled}
                                className={`crm-element crm-action crm-control ${styles.option} ${selected ? styles['option--selected'] : ''}`}
                                onClick={() => {
                                    update(parsed.hours, minute);
                                }}
                            >
                                {String(minute).padStart(2, '0')}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
