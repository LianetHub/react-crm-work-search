import { useState, type FC, type Ref } from 'react';
import { Eye, EyeSlash, X } from '@phosphor-icons/react';
import styles from './text-field.module.scss';

export interface TextFieldProps {
  id: string;
  'aria-label'?: string;
  inputMode?: 'numeric' | 'text';
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  invalid?: boolean;
  placeholder?: string;
  type?: 'text' | 'password' | 'date' | 'time' | 'tel';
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
  value,
  onChange,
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
  const password = type === 'password';
  const errorId = error ? `${id}-error` : undefined;
  const inputClassName =
    error || invalid
      ? `${styles['text-field__input']} ${styles['text-field__input--error']}`
      : styles['text-field__input'];

  return (
    <div
      className={`crm-element crm-layout ${styles['text-field']} ${appearance === 'auth' ? styles['text-field--auth'] : ''}`}
    >
      <label
        className={`crm-element crm-label ${styles['text-field__label']}`}
        htmlFor={id}
      >
        {label}
      </label>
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
          value={value}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={error || invalid ? true : undefined}
          aria-describedby={errorId}
          onChange={(event) => {
            onChange(event.target.value);
          }}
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
            <X className="crm-element crm-icon" size={20} aria-hidden="true" />
          </button>
        )}
        {password && (
          <button
            type="button"
            className={`crm-element crm-action crm-control ${styles.reveal}`}
            aria-label={visible ? 'Скрыть пароль' : 'Показать пароль'}
            aria-controls={id}
            aria-pressed={visible}
            disabled={disabled}
            onClick={() => setVisible((value) => !value)}
          >
            {visible ? (
              <EyeSlash className="crm-element crm-icon" size={20} />
            ) : (
              <Eye className="crm-element crm-icon" size={20} />
            )}
          </button>
        )}
      </div>
      {error ? (
        <p
          id={errorId}
          className={`crm-element crm-text ${styles['text-field__error']}`}
        >
          {error}
        </p>
      ) : null}
    </div>
  );
};
