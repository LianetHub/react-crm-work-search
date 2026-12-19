import { Text } from '@/shared/ui/typography';
import { useState, type FC, type Ref, type KeyboardEventHandler } from 'react';
import {
    EyeIcon,
    EyeSlashIcon,
    QuestionIcon,
    XIcon,
} from '@phosphor-icons/react';
import styles from './text-field.module.scss';

export interface TextFieldProps {
    id: string;
    'aria-label'?: string;
    inputMode?: 'numeric' | 'text';
    label: string;
    required?: boolean;
    hint?: string;
    min?: number;
    max?: number;
    step?: number;
    value: string;
    onChange: (value: string) => void;
    onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
    error?: string;
    invalid?: boolean;
    placeholder?: string;
    type?:
        | 'text'
        | 'password'
        | 'date'
        | 'datetime-local'
        | 'time'
        | 'tel'
        | 'number';
    disabled?: boolean;
    readOnly?: boolean;
    autoComplete?: string;
    inputRef?: Ref<HTMLInputElement>;
    appearance?: 'default' | 'auth';
    clearable?: boolean;
}

export const TextField: FC<TextFieldProps> = ({
    id,
    'aria-label': ariaLabel,
    inputMode,
    label,
    required,
    hint,
    min,
    max,
    step,
    value,
    onChange,
    onKeyDown,
    error,
    invalid,
    placeholder,
    type = 'text',
    disabled = false,
    readOnly,
    autoComplete,
    inputRef,
    appearance = 'default',
    clearable = false,
}: TextFieldProps) => {
    const [visible, setVisible] = useState(false);
    const [hintOpen, setHintOpen] = useState(false);
    const password = type === 'password';
    const errorId = error ? `${id}-error` : undefined;
    const hintId = hint && hintOpen ? `${id}-hint` : undefined;
    const inputClassName =
        error || invalid
            ? `${styles['text-field__input']} ${styles['text-field__input--error']}`
            : styles['text-field__input'];

    return (
        <div
            className={`crm-element crm-layout ${styles['text-field']} ${appearance === 'auth' ? styles['text-field--auth'] : ''}`}
        >
            <div
                className={`crm-element crm-layout ${styles['text-field__label-row']}`}
            >
                <label
                    className={`crm-element crm-label ${styles['text-field__label']}`}
                    htmlFor={id}
                >
                    {label}
                    {required && (
                        <span
                            className={`crm-element ${styles['text-field__required']}`}
                            aria-hidden="true"
                        >
                            {' '}
                            *
                        </span>
                    )}
                </label>
                {hint && (
                    <>
                        <button
                            type="button"
                            className={`crm-element crm-action ${styles['text-field__hint-button']}`}
                            aria-label={`Подсказка: ${label}`}
                            aria-describedby={hintId}
                            onMouseEnter={() => setHintOpen(true)}
                            onMouseLeave={() => setHintOpen(false)}
                            onFocus={() => setHintOpen(true)}
                            onBlur={() => setHintOpen(false)}
                            onClick={() => setHintOpen(true)}
                            onKeyDown={(event) => {
                                if (event.key === 'Escape') {
                                    setHintOpen(false);
                                    event.stopPropagation();
                                }
                            }}
                        >
                            <QuestionIcon
                                className="crm-element crm-icon"
                                size={20}
                                aria-hidden="true"
                            />
                        </button>
                        {hintOpen && (
                            <span
                                id={hintId}
                                role="tooltip"
                                className={`crm-element ${styles['text-field__hint']}`}
                            >
                                {hint}
                            </span>
                        )}
                    </>
                )}
            </div>
            <div
                className={`crm-element crm-layout ${(password ? styles.password : styles.control) ?? ''} ${clearable ? styles.clearable : ''}`}
            >
                <input
                    id={id}
                    aria-label={ariaLabel}
                    inputMode={inputMode}
                    ref={inputRef}
                    name={id}
                    autoComplete={autoComplete}
                    readOnly={readOnly}
                    className={`crm-element crm-input crm-control ${inputClassName ?? ''}`}
                    type={password && visible ? 'text' : type}
                    required={required}
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    placeholder={placeholder}
                    disabled={disabled}
                    aria-invalid={error || invalid ? true : undefined}
                    aria-describedby={
                        [errorId, hintId].filter(Boolean).join(' ') || undefined
                    }
                    onChange={(event) => {
                        onChange(event.target.value);
                    }}
                    onKeyDown={onKeyDown}
                />
                {clearable && !password && value && !disabled && !readOnly && (
                    <button
                        type="button"
                        className={`crm-element crm-action crm-control ${styles.reveal}`}
                        aria-label="Очистить поиск"
                        aria-controls={id}
                        onClick={(event) => {
                            onChange('');
                            event.currentTarget.parentElement
                                ?.querySelector('input')
                                ?.focus();
                        }}
                    >
                        <XIcon
                            className="crm-element crm-icon"
                            size={20}
                            aria-hidden="true"
                        />
                    </button>
                )}
                {password && (
                    <button
                        type="button"
                        className={`crm-element crm-action crm-control ${styles.reveal}`}
                        aria-label={
                            visible ? 'Скрыть пароль' : 'Показать пароль'
                        }
                        aria-controls={id}
                        aria-pressed={visible}
                        disabled={disabled}
                        onClick={() => setVisible((value) => !value)}
                    >
                        {visible ? (
                            <EyeSlashIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        ) : (
                            <EyeIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        )}
                    </button>
                )}
            </div>
            {error ? (
                <Text
                    as="p"
                    id={errorId}
                    className={`crm-element crm-text ${styles['text-field__error']}`}
                >
                    {error}
                </Text>
            ) : null}
        </div>
    );
};
