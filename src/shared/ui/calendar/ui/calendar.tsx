import { Text } from '@/shared/ui/typography';
import {
    useEffect,
    useRef,
    useState,
    type FC,
    type KeyboardEvent,
} from 'react';
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    CheckIcon,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import {
    DAY_STEP,
    WEEKDAYS,
    addDays,
    buildCells,
    calendarDate,
    formatLong,
    formatNumeric,
    monthName,
    monthTitle,
    parseIso,
    readToday,
    selectionText,
    toIso,
    type CalendarCell,
    type CalendarRange,
} from '../model/calendar-date';
import styles from './calendar.module.scss';

interface CalendarBaseProps {
    today?: string;
    autoFocus?: boolean;
    onClose?: () => void;
    actionLabel?: string;
    onAction?: (date?: string) => void;
    minDate?: string;
    maxDate?: string;
    onInputError?: (message?: string) => void;
}

interface CalendarDayProps extends CalendarBaseProps {
    mode: 'day';
    value: string | null;
    onChange: (value: string) => void;
}

interface CalendarRangeProps extends CalendarBaseProps {
    mode: 'range';
    value: CalendarRange;
    onChange: (value: CalendarRange) => void;
}

export type { CalendarRange };
export type CalendarProps = CalendarDayProps | CalendarRangeProps;

export const Calendar: FC<CalendarProps> = (props) => {
    const dateInput = useRef<HTMLInputElement>(null);
    const [inputError, setInputError] = useState<string>();

    function inputMessage(message?: string) {
        setInputError(message);
        props.onInputError?.(message);
    }

    const [today] = useState(() => props.today ?? readToday());
    const selectedIso =
        props.mode === 'day'
            ? props.value
            : (props.value.from ?? props.value.to);
    const initialIso = selectedIso ?? today;
    const initialDate = parseIso(initialIso);
    const [visibleMonth, setVisibleMonth] = useState(() => ({
        year: initialDate.getUTCFullYear(),
        month: initialDate.getUTCMonth(),
    }));
    const [focusedIso, setFocusedIso] = useState(initialIso);
    const gridRef = useRef<HTMLDivElement>(null);
    const shouldFocus = useRef(props.autoFocus ?? false);

    useEffect(() => {
        if (shouldFocus.current) {
            gridRef.current
                ?.querySelector<HTMLButtonElement>('[data-focused="true"]')
                ?.focus();
        }
        shouldFocus.current = false;
    }, [focusedIso]);

    const title = monthTitle(visibleMonth.year, visibleMonth.month);
    const previous = calendarDate(visibleMonth.year, visibleMonth.month - 1, 1);
    const next = calendarDate(visibleMonth.year, visibleMonth.month + 1, 1);
    const previousName = monthName(
        previous.getUTCFullYear(),
        previous.getUTCMonth(),
    );
    const nextName = monthName(next.getUTCFullYear(), next.getUTCMonth());
    const cells = buildCells(visibleMonth.year, visibleMonth.month);
    const rows: CalendarCell[][] = [];
    for (let index = 0; index < cells.length; index += 7) {
        rows.push(cells.slice(index, index + 7));
    }

    function showMonth(offset: number) {
        const date = calendarDate(
            visibleMonth.year,
            visibleMonth.month + offset,
            1,
        );
        setVisibleMonth({
            year: date.getUTCFullYear(),
            month: date.getUTCMonth(),
        });
        setFocusedIso(toIso(date));
    }

    function moveFocus(amount: number) {
        shouldFocus.current = true;
        let nextIso = addDays(focusedIso, amount);
        if (props.minDate && nextIso < props.minDate) {
            nextIso = props.minDate;
        }
        if (props.maxDate && nextIso > props.maxDate) {
            nextIso = props.maxDate;
        }
        const date = parseIso(nextIso);
        setFocusedIso(nextIso);
        setVisibleMonth({
            year: date.getUTCFullYear(),
            month: date.getUTCMonth(),
        });
    }

    function select(iso: string) {
        if (props.minDate && iso < props.minDate) {
            inputMessage('Прошедшую дату выбрать нельзя');

            return;
        }
        if (props.maxDate && iso > props.maxDate) {
            inputMessage('Будущую дату выбрать нельзя');

            return;
        }
        inputMessage(undefined);
        if (dateInput.current) {
            dateInput.current.value = formatNumeric(iso);
            dateInput.current.setCustomValidity('');
        }
        setFocusedIso(iso);
        const date = parseIso(iso);
        setVisibleMonth({
            year: date.getUTCFullYear(),
            month: date.getUTCMonth(),
        });

        if (props.mode === 'day') {
            props.onChange(iso);

            return;
        }

        const { from, to } = props.value;
        if (!from || to) {
            props.onChange({ from: iso, to: null });

            return;
        }

        if (iso < from) {
            props.onChange({ from: iso, to: from });

            return;
        }

        props.onChange({ from, to: iso });
    }

    function commitInput(): string | undefined {
        if (props.mode !== 'day') {
            return undefined;
        }
        const input = dateInput.current;
        if (!input) {
            return undefined;
        }
        const match = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(input.value);
        const iso = match ? match[3] + '-' + match[2] + '-' + match[1] : '';

        function getDateError() {
            if (
                !iso ||
                iso.startsWith('0000-') ||
                toIso(parseIso(iso)) !== iso
            ) {
                return 'Введите существующую дату в формате ДД.ММ.ГГГГ';
            }
            if (props.minDate && iso < props.minDate) {
                return 'Прошедшую дату выбрать нельзя';
            }
            if (props.maxDate && iso > props.maxDate) {
                return 'Будущую дату выбрать нельзя';
            }

            return undefined;
        }

        const message = getDateError();
        input.setCustomValidity(message ?? '');
        inputMessage(message);
        if (message) {
            if (!props.onInputError) {
                input.reportValidity();
            }

            return undefined;
        }
        select(iso);

        return iso;
    }

    function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key !== 'Escape') {
            return;
        }

        event.preventDefault();
        event.stopPropagation();
        props.onClose?.();
    }

    function handleDayKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
        const step = DAY_STEP[event.key];
        if (step === undefined) {
            return;
        }

        event.preventDefault();
        moveFocus(step);
    }

    function isSelected(iso: string): boolean {
        if (props.mode === 'day') {
            return props.value === iso;
        }

        return props.value.from === iso || props.value.to === iso;
    }

    function isInRange(iso: string): boolean {
        if (props.mode !== 'range' || !props.value.from || !props.value.to) {
            return false;
        }

        const start =
            props.value.from < props.value.to
                ? props.value.from
                : props.value.to;
        const end =
            props.value.from < props.value.to
                ? props.value.to
                : props.value.from;

        return iso > start && iso < end;
    }

    return (
        <div
            className={`crm-element crm-layout ${styles.calendar}`}
            onKeyDown={handleKeyDown}
        >
            <Text
                as="p"
                className={`crm-element crm-text ${styles.calendar__title}`}
            >
                {title}
            </Text>
            <div
                className={`crm-element crm-layout ${styles.calendar__months}`}
            >
                <button
                    className={`crm-element crm-action crm-control ${styles.calendar__monthButton}`}
                    type="button"
                    aria-label={`Предыдущий месяц, ${previousName}`}
                    onClick={() => {
                        showMonth(-1);
                    }}
                >
                    <ArrowLeftIcon
                        className="crm-element crm-icon"
                        size={20}
                        aria-hidden="true"
                    />
                    {previousName}
                </button>
                <button
                    className={`crm-element crm-action crm-control ${styles.calendar__monthButton}`}
                    type="button"
                    aria-label={`Следующий месяц, ${nextName}`}
                    onClick={() => {
                        showMonth(1);
                    }}
                >
                    {nextName}
                    <ArrowRightIcon
                        className="crm-element crm-icon"
                        size={20}
                        aria-hidden="true"
                    />
                </button>
            </div>
            <div
                ref={gridRef}
                className={`crm-element crm-layout ${styles.calendar__grid}`}
                role="grid"
                aria-label={title}
            >
                <div
                    className={`crm-element crm-layout ${styles.calendar__weekdays}`}
                    role="row"
                >
                    {WEEKDAYS.map((day) => (
                        <span
                            key={day}
                            className={`crm-element crm-content ${styles.calendar__weekday}`}
                            role="columnheader"
                        >
                            {day}
                        </span>
                    ))}
                </div>
                <div
                    className={`crm-element crm-layout ${styles.calendar__weeks}`}
                >
                    {rows.map((row) => (
                        <div
                            key={row.map((cell) => cell.iso).join('.')}
                            className={`crm-element crm-layout ${styles.calendar__week}`}
                            role="row"
                        >
                            {row.map((cell) => {
                                if (cell.outside) {
                                    return (
                                        <span
                                            key={cell.iso}
                                            role="gridcell"
                                            aria-disabled="true"
                                            className={`crm-element crm-content ${styles.calendar__day}`}
                                        />
                                    );
                                }
                                const selected = isSelected(cell.iso);
                                const dayClass = [
                                    styles.calendar__day,
                                    cell.outside
                                        ? styles['calendar__day--outside']
                                        : '',
                                    isInRange(cell.iso)
                                        ? styles['calendar__day--inRange']
                                        : '',
                                    selected
                                        ? styles['calendar__day--selected']
                                        : '',
                                ]
                                    .filter(Boolean)
                                    .join(' ');

                                return (
                                    <button
                                        key={cell.iso}
                                        className={`crm-element crm-action crm-control ${dayClass ?? ''}`}
                                        type="button"
                                        role="gridcell"
                                        disabled={Boolean(
                                            (props.minDate &&
                                                cell.iso < props.minDate) ||
                                            (props.maxDate &&
                                                cell.iso > props.maxDate),
                                        )}
                                        tabIndex={
                                            cell.iso === focusedIso ? 0 : -1
                                        }
                                        data-focused={
                                            cell.iso === focusedIso
                                                ? 'true'
                                                : undefined
                                        }
                                        aria-selected={selected}
                                        aria-current={
                                            cell.iso === today
                                                ? 'date'
                                                : undefined
                                        }
                                        aria-label={formatLong(cell.iso)}
                                        onClick={() => {
                                            select(cell.iso);
                                        }}
                                        onKeyDown={handleDayKeyDown}
                                    >
                                        {cell.label}
                                    </button>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>
            <div
                className={`crm-element crm-layout ${styles.calendar__selected}`}
                hidden={props.mode === 'range' && !selectionText(props)}
            >
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles.calendar__selectedLabel}`}
                >
                    {props.mode === 'range' ? 'Период' : 'Дата'}
                </Text>
                {props.mode === 'day' ? (
                    <input
                        ref={dateInput}
                        key={props.value}
                        aria-invalid={Boolean(inputError) || undefined}
                        aria-label="Дата"
                        className={`crm-element crm-input crm-control ${styles.calendar__selectedValue}`}
                        defaultValue={
                            props.value ? formatNumeric(props.value) : ''
                        }
                        placeholder="ДД.ММ.ГГГГ"
                        inputMode="numeric"
                        onChange={(event) => {
                            event.currentTarget.setCustomValidity('');
                            inputMessage(undefined);
                        }}
                        onBlur={() => {
                            commitInput();
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'Enter') {
                                event.preventDefault();
                                event.currentTarget.blur();
                            }
                        }}
                    />
                ) : (
                    <>
                        {selectionText(props) && (
                            <Text
                                as="p"
                                className={`crm-element crm-text ${styles.calendar__selectedValue}`}
                            >
                                {selectionText(props)}
                            </Text>
                        )}
                    </>
                )}
            </div>
            {props.actionLabel && props.onAction ? (
                <div
                    className={`crm-element crm-layout ${styles.calendar__action}`}
                >
                    <Button
                        variant="primary"
                        icon={
                            <CheckIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        }
                        onClick={() => {
                            if (props.mode === 'day') {
                                const date = commitInput();
                                if (date) {
                                    props.onAction?.(date);
                                }
                            } else {
                                props.onAction?.();
                            }
                        }}
                    >
                        {props.actionLabel}
                    </Button>
                </div>
            ) : null}
        </div>
    );
};
