import { Text } from '@/shared/ui/typography';
import { CaretDownIcon } from '@phosphor-icons/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import field from '../../text-field/ui/text-field.module.scss';
import styles from './select-field.module.scss';

export interface SelectFieldProps {
    label: string;
    error?: string;
    required?: boolean;
    id: string;
    disabled?: boolean;
    value: string;
    selectedValues?: readonly string[];
    summary?: string;
    onChange: (value: string) => void;
    options: readonly { value: string; label: string; disabled?: boolean }[];
    menuWidth?: number;
    menuAlign?: 'start' | 'end';
    size?: 'field' | 'compact';
    hideLabel?: boolean;
}
export function SelectField({
    id,
    label,
    error,
    required,
    disabled,
    value,
    selectedValues,
    summary,
    onChange,
    options,
    menuWidth,
    menuAlign = 'start',
    size = 'field',
    hideLabel,
}: SelectFieldProps) {
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(value);
    const [keyboard, setKeyboard] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const menu = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState({
        left: 0,
        top: 0,
        width: 0,
        maxHeight: 352,
    });
    useLayoutEffect(() => {
        if (!open) {
            return;
        }

        function locate() {
            const rect = root.current?.getBoundingClientRect();
            if (!rect) {
                return;
            }
            const contentWidth =
                size === 'compact'
                    ? (menu.current?.getBoundingClientRect().width ?? 0)
                    : 0;
            const width = Math.min(
                menuWidth ?? Math.max(rect.width, contentWidth),
                window.innerWidth - 16,
            );
            const below = window.innerHeight - rect.bottom - 16;
            const above = rect.top - 16;
            const desired = Math.min(
                352,
                (menu.current?.scrollHeight ?? 352) + 2,
            );
            const flip = below < desired && above > below;
            const maxHeight = Math.max(44, Math.min(352, flip ? above : below));
            setPosition({
                left: Math.max(
                    8,
                    Math.min(
                        menuAlign === 'end' ? rect.right - width : rect.left,
                        window.innerWidth - width - 8,
                    ),
                ),
                top: flip
                    ? Math.max(8, rect.top - Math.min(desired, maxHeight) - 8)
                    : rect.bottom + 8,
                width,
                maxHeight,
            });
        }

        locate();
        window.addEventListener('resize', locate);
        window.addEventListener('scroll', locate, true);

        return () => {
            window.removeEventListener('resize', locate);
            window.removeEventListener('scroll', locate, true);
        };
    }, [open, menuWidth, menuAlign, size]);
    useEffect(() => {
        if (!open) {
            return;
        }

        function outside(event: PointerEvent) {
            if (
                !root.current?.contains(event.target as Node) &&
                !menu.current?.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        }

        document.addEventListener('pointerdown', outside);

        return () => document.removeEventListener('pointerdown', outside);
    }, [open]);
    const enabled = options.filter((option) => !option.disabled);
    useEffect(() => {
        if (open && keyboard) {
            menu.current
                ?.querySelector('[data-active]')
                ?.scrollIntoView({ block: 'nearest' });
        }
    }, [active, open, keyboard]);

    return (
        <div
            className={`crm-element crm-layout ${field['text-field']} ${size === 'compact' ? styles.compact : ''}`}
        >
            <label
                className={`crm-element crm-label ${(hideLabel ? styles.hiddenLabel : field['text-field__label']) ?? ''}`}
                htmlFor={id}
            >
                {label}
                {required && (
                    <span aria-hidden="true" className={styles.required}>
                        {' '}
                        *
                    </span>
                )}
            </label>
            <div className={`crm-element crm-layout ${styles.control}`}>
                <div
                    className="crm-element crm-layout"
                    ref={root}
                    onBlur={(event) => {
                        if (
                            !event.currentTarget.contains(event.relatedTarget)
                        ) {
                            setOpen(false);
                        }
                    }}
                >
                    <button
                        type="button"
                        id={id}
                        role="combobox"
                        aria-required={required}
                        disabled={disabled}
                        aria-expanded={open}
                        aria-haspopup="listbox"
                        aria-controls={`${id}-list`}
                        aria-activedescendant={
                            open
                                ? `${id}-option-${options.findIndex((option) => option.value === active)}`
                                : undefined
                        }
                        className={`crm-element crm-action crm-control ${field['text-field__input']} ${styles.select} ${error ? field['text-field__input--error'] : ''}`}
                        aria-invalid={Boolean(error) || undefined}
                        aria-describedby={error ? `${id}-error` : undefined}
                        onClick={() => {
                            setKeyboard(false);
                            setActive(value);
                            setOpen(!open);
                        }}
                        onKeyDown={(event) => {
                            if (event.key === 'Escape' && open) {
                                event.preventDefault();
                                event.stopPropagation();
                                setOpen(false);

                                return;
                            }
                            if (
                                [
                                    'ArrowDown',
                                    'ArrowUp',
                                    'Home',
                                    'End',
                                ].includes(event.key)
                            ) {
                                event.preventDefault();
                                setKeyboard(true);
                                const index = enabled.findIndex(
                                    (option) => option.value === active,
                                );

                                function getNext() {
                                    if (event.key === 'Home') {
                                        return 0;
                                    }
                                    if (event.key === 'End') {
                                        return enabled.length - 1;
                                    }
                                    if (!open) {
                                        return Math.max(
                                            0,
                                            enabled.findIndex(
                                                (option) =>
                                                    option.value === value,
                                            ),
                                        );
                                    }

                                    return Math.max(
                                        0,
                                        Math.min(
                                            enabled.length - 1,
                                            index +
                                                (event.key === 'ArrowDown'
                                                    ? 1
                                                    : -1),
                                        ),
                                    );
                                }

                                const next = getNext();
                                setActive(enabled[next]?.value ?? '');
                                setOpen(true);
                            } else if (
                                open &&
                                ['Enter', ' '].includes(event.key)
                            ) {
                                event.preventDefault();
                                if (
                                    enabled.some(
                                        (option) => option.value === active,
                                    )
                                ) {
                                    onChange(active);
                                }
                                if (!selectedValues) {
                                    setOpen(false);
                                }
                            }
                        }}
                    >
                        {summary ??
                            options.find((option) => option.value === value)
                                ?.label ??
                            ''}
                    </button>
                    <CaretDownIcon
                        className={`crm-element crm-icon ${styles.caret} ${open ? styles.caretOpen : ''}`}
                        size={size === 'compact' ? 16 : 20}
                        aria-hidden="true"
                    />
                    {open &&
                        createPortal(
                            <div
                                ref={menu}
                                id={`${id}-list`}
                                role="listbox"
                                aria-multiselectable={
                                    selectedValues ? true : undefined
                                }
                                aria-label={label}
                                className={`crm-element crm-layout ${styles.menu}`}
                                style={{
                                    ...position,
                                    ...(size === 'compact' &&
                                    menuWidth === undefined
                                        ? {
                                              width: 'max-content',
                                              minWidth: position.width,
                                              maxWidth: 'calc(100vw - 16px)',
                                          }
                                        : {}),
                                }}
                            >
                                {options.map((option, index) => (
                                    <div
                                        key={option.value}
                                        id={`${id}-option-${index}`}
                                        role="option"
                                        aria-selected={
                                            selectedValues?.includes(
                                                option.value,
                                            ) ?? value === option.value
                                        }
                                        aria-disabled={
                                            option.disabled || undefined
                                        }
                                        data-active={
                                            (keyboard &&
                                                active === option.value) ||
                                            undefined
                                        }
                                        className={`crm-element crm-layout ${styles.option}`}
                                        onPointerMove={() => {
                                            setKeyboard(false);
                                            if (!option.disabled) {
                                                setActive(option.value);
                                            }
                                        }}
                                        onPointerDown={(event) =>
                                            event.preventDefault()
                                        }
                                        onClick={() => {
                                            if (!option.disabled) {
                                                onChange(option.value);
                                                if (!selectedValues) {
                                                    setOpen(false);
                                                }
                                            }
                                        }}
                                    >
                                        {option.label}
                                    </div>
                                ))}
                            </div>,
                            document.body,
                        )}
                </div>
            </div>
            {error && (
                <Text
                    as="p"
                    id={`${id}-error`}
                    className={`crm-element crm-text ${field['text-field__error']}`}
                >
                    {error}
                </Text>
            )}
        </div>
    );
}
