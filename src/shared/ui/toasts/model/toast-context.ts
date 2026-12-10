import { createContext, useContext } from 'react';
import type { MessageProps } from '@/shared/ui/message';

export type ToastInput = Pick<
    MessageProps,
    'title' | 'text' | 'tone' | 'icon'
> & {
    action?: { label: string; run: () => void };
    duration?: number;
};
export interface ToastCommands {
    notify: (input: ToastInput, key?: string) => string;
    dismiss: (key: string) => void;
    reset: () => void;
}
export const ToastContext = createContext<ToastCommands | null>(null);
export function useToasts() {
    const context = useContext(ToastContext);
    if (!context) {
        throw new Error('ToastProvider is required');
    }

    return context;
}
