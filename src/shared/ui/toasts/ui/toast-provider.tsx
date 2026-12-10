import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { Message } from '@/shared/ui/message';
import { Button } from '@/shared/ui/button';
import { ToastContext, type ToastInput } from '../model/toast-context';
import styles from './toasts.module.scss';

type Entry = ToastInput & { key: string; expires?: number };
export function ToastProvider({ children }: { children: ReactNode }) {
    const [items, setItems] = useState<Entry[]>([]);
    const [epoch, setEpoch] = useState(0);
    const revision = useRef(0);
    const sequence = useRef(0);
    const reset = useCallback(() => {
        revision.current++;
        setEpoch(revision.current);
        setItems([]);
    }, []);
    const dismiss = useCallback(
        (key: string) =>
            setItems((current) => current.filter((item) => item.key !== key)),
        [],
    );
    const notify = useCallback(
        (input: ToastInput, suppliedKey?: string) => {
            const key = suppliedKey ?? `toast-${++sequence.current}`;
            // A response from a previous login must not notify the next account.
            if (epoch !== revision.current) {
                return key;
            }
            const duration = input.duration ?? 5000;
            const entry = {
                ...input,
                key,
                expires: duration > 0 ? Date.now() + duration : undefined,
            };
            setItems((current) => [
                ...current.filter((item) => item.key !== key).slice(-4),
                entry,
            ]);

            return key;
        },
        [epoch],
    );
    const commands = useMemo(
        () => ({ notify, dismiss, reset }),
        [notify, dismiss, reset],
    );
    useEffect(() => {
        const expires = Math.min(
            ...items.flatMap((item) => (item.expires ? [item.expires] : [])),
        );
        if (!Number.isFinite(expires)) {
            return;
        }
        const timer = window.setTimeout(
            () =>
                setItems((current) =>
                    current.filter(
                        (item) => !item.expires || item.expires > Date.now(),
                    ),
                ),
            Math.max(0, expires - Date.now()),
        );

        return () => window.clearTimeout(timer);
    }, [items]);

    return (
        <ToastContext.Provider value={commands}>
            {children}
            {items.length > 0 &&
                createPortal(
                    <div
                        id="crm-action-toasts"
                        data-toast-viewport
                        className={`crm-element crm-layout ${styles.viewport}`}
                        role="region"
                        aria-label="Уведомления действий"
                        tabIndex={-1}
                    >
                        {items.map((item) => (
                            <Message
                                key={item.key}
                                className={styles.item}
                                title={item.title}
                                text={item.text}
                                tone={item.tone}
                                icon={item.icon}
                                onClose={() => dismiss(item.key)}
                                action={
                                    item.action ? (
                                        <Button
                                            variant="secondary"
                                            onClick={() => {
                                                dismiss(item.key);
                                                item.action!.run();
                                            }}
                                        >
                                            {item.action.label}
                                        </Button>
                                    ) : undefined
                                }
                            />
                        ))}
                    </div>,
                    document.body,
                )}
        </ToastContext.Provider>
    );
}
