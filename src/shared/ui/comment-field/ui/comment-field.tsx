import {
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    type FC,
    type Ref,
} from 'react';
import styles from './comment-field.module.scss';

export interface CommentFieldProps {
    id: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    inputRef?: Ref<HTMLTextAreaElement>;
    appearance?: 'legacy' | 'note';
    disabled?: boolean;
}

export const CommentField: FC<CommentFieldProps> = ({
    id,
    label,
    value,
    onChange,
    placeholder,
    inputRef,
    appearance = 'legacy',
    disabled = false,
}: CommentFieldProps) => {
    const element = useRef<HTMLTextAreaElement | null>(null);
    useImperativeHandle(inputRef, () => element.current!, []);
    const manualHeight = useRef(80);
    const drag = useRef<{ y: number; height: number } | null>(null);
    useLayoutEffect(() => {
        const input = element.current;
        if (!input || appearance !== 'note') {
            return;
        }
        input.style.height = '0px';
        input.style.height = `${Math.ceil(Math.max(manualHeight.current, input.scrollHeight + 2) / 4) * 4}px`;
    }, [value, appearance]);

    return (
        <div
            className={`crm-element crm-layout ${styles['comment-field']} ${appearance === 'note' ? styles['comment-field--note'] : ''}`}
        >
            <label
                className={`crm-element crm-label ${styles['comment-field__label']}`}
                htmlFor={id}
            >
                {label}
            </label>
            <div
                className={`crm-element crm-layout ${styles['comment-field__control']}`}
            >
                <textarea
                    ref={element}
                    id={id}
                    disabled={disabled}
                    className={`crm-element crm-textarea crm-control ${styles['comment-field__input']}`}
                    value={value}
                    placeholder={placeholder}
                    onChange={(event) => {
                        onChange(event.target.value);
                    }}
                />
                {appearance === 'note' && (
                    <button
                        type="button"
                        className={`crm-element crm-action crm-control ${styles['comment-field__resize']}`}
                        aria-label="Изменить высоту заметки"
                        onPointerDown={(event) => {
                            if (!element.current) {
                                return;
                            }
                            drag.current = {
                                y: event.clientY,
                                height: element.current.offsetHeight,
                            };
                            event.currentTarget.setPointerCapture(
                                event.pointerId,
                            );
                        }}
                        onPointerMove={(event) => {
                            if (!drag.current || !element.current) {
                                return;
                            }
                            manualHeight.current = Math.max(
                                80,
                                Math.round(
                                    (drag.current.height +
                                        event.clientY -
                                        drag.current.y) /
                                        4,
                                ) * 4,
                            );
                            element.current.style.height = `${manualHeight.current}px`;
                        }}
                        onPointerUp={() => {
                            drag.current = null;
                        }}
                        onPointerCancel={() => {
                            drag.current = null;
                        }}
                        onKeyDown={(event) => {
                            if (
                                !element.current ||
                                !['ArrowUp', 'ArrowDown'].includes(event.key)
                            ) {
                                return;
                            }
                            event.preventDefault();
                            manualHeight.current = Math.max(
                                80,
                                element.current.offsetHeight +
                                    (event.key === 'ArrowDown' ? 20 : -20),
                            );
                            element.current.style.height = `${manualHeight.current}px`;
                        }}
                    />
                )}
            </div>
        </div>
    );
};
