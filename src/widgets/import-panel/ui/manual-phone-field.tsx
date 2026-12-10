import { useLayoutEffect, useRef, useState, type FC } from 'react';
import { TextField, type TextFieldProps } from '@/shared/ui/text-field';
import { formatPhoneInput } from '@/shared/lib/phone';

type ManualPhoneFieldProps = Omit<TextFieldProps, 'type' | 'inputRef'>;

export const ManualPhoneField: FC<ManualPhoneFieldProps> = ({
    value,
    onChange,
    ...props
}) => {
    const input = useRef<HTMLInputElement>(null);
    const deletion = useRef('Backspace');
    const [selection, setSelection] = useState<{ position: number }>();

    useLayoutEffect(() => {
        if (selection && document.activeElement === input.current) {
            input.current?.setSelectionRange(
                selection.position,
                selection.position,
            );
        }
    }, [selection]);

    function handleChange(next: string) {
        const caret = input.current?.selectionStart ?? next.length;
        let digits = next.replace(/\D/g, '');
        let before = next.slice(0, caret).replace(/\D/g, '').length;
        // Deleting a mask separator should remove a digit rather than restore it.
        if (next.length < value.length && digits === value.replace(/\D/g, '')) {
            const forward = deletion.current === 'Delete';
            const index = forward ? before : before - 1;
            if (index >= 0 && index < digits.length) {
                digits = digits.slice(0, index) + digits.slice(index + 1);
                if (!forward) {
                    before = Math.max(0, before - 1);
                }
            }
        }
        const formatted = formatPhoneInput(digits);
        let position = formatted ? 1 : 0;
        let seen = 0;
        while (position < formatted.length && seen < before) {
            if (/\d/.test(formatted[position])) {
                seen += 1;
            }
            position += 1;
        }
        onChange(formatted);
        setSelection({ position });
    }

    return (
        <TextField
            {...props}
            type="tel"
            autoComplete="tel"
            inputRef={input}
            value={value}
            onChange={handleChange}
            onKeyDown={(event) => {
                deletion.current = event.key;
            }}
        />
    );
};
