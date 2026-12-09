import { useEffect, useId } from 'react';
import { useToasts, type ToastInput } from '../model/toast-context';

// For view states (including fixtures). One state owns one entry; no inline copy.
// Cleanup removes stale progress/errors on retry or leaving the view.
export function ToastNotice({
    title,
    text,
    tone,
    duration,
}: Omit<ToastInput, 'icon' | 'action'>) {
    const { notify, dismiss } = useToasts();
    const key = useId();
    useEffect(() => {
        notify({ title, text, tone, duration }, key);

        return () => dismiss(key);
    }, [notify, dismiss, key, title, text, tone, duration]);

    return null;
}
