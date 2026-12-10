import { useEffect, useRef, useState } from 'react';
import { useAnchoredPanel, useNarrowViewport } from '@/shared/lib/hooks';
import { useToasts } from '@/shared/ui/toasts';
import type { CalendarRange } from '@/shared/ui/calendar';

export interface UseStatisticsCalendarResult {
    open: boolean;
    range: CalendarRange;
    calendarPosition: { left: number; top: number } | undefined;
    triggerRef: React.RefObject<HTMLButtonElement | null>;
    areaRef: React.RefObject<HTMLDivElement | null>;
    /** Закрывает календарь и возвращает фокус на кнопку. */
    close: () => void;
    /** Закрывает календарь без возврата фокуса (для кнопок источника/периода). */
    dismissCalendar: () => void;
    toggleCalendar: () => void;
    setRange: (range: CalendarRange) => void;
    reportCalendarError: (error: string | undefined) => void;
}

interface UseStatisticsCalendarOptions {
    initialOpen?: boolean;
}

export function useStatisticsCalendar({
    initialOpen = false,
}: UseStatisticsCalendarOptions): UseStatisticsCalendarResult {
    const narrow = useNarrowViewport();
    const [open, setOpen] = useState(initialOpen);
    const [range, setRange] = useState<CalendarRange>({ from: null, to: null });
    const { notify } = useToasts();

    function reportCalendarError(message: string | undefined) {
        if (message) {
            notify({ title: message, tone: 'danger' });
        }
    }

    const triggerRef = useRef<HTMLButtonElement>(null);
    const areaRef = useRef<HTMLDivElement>(null);

    const calendarPosition = useAnchoredPanel(
        triggerRef,
        areaRef,
        open && !narrow,
        '[data-statistics]',
    );

    function dismissCalendar() {
        setOpen(false);
    }

    function close() {
        setOpen(false);
        triggerRef.current?.focus();
    }

    function toggleCalendar() {
        if (open) {
            close();

            return;
        }
        setRange({ from: null, to: null });
        setOpen(true);
    }

    useEffect(() => {
        if (!open) {
            return;
        }

        function outside(e: PointerEvent) {
            if (
                e.target instanceof Node &&
                !areaRef.current?.contains(e.target) &&
                !triggerRef.current?.contains(e.target)
            ) {
                setOpen(false);
            }
        }

        document.addEventListener('pointerdown', outside);

        return () => document.removeEventListener('pointerdown', outside);
    }, [open]);

    return {
        open,
        range,
        calendarPosition,
        triggerRef,
        areaRef,
        close,
        dismissCalendar,
        toggleCalendar,
        setRange,
        reportCalendarError,
    };
}
