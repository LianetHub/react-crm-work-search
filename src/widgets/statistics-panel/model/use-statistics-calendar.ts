import { useEffect, useRef, useState } from 'react';
import { useAnchoredPanel, useNarrowViewport } from '@/shared/lib/hooks';
import type { CalendarRange } from '@/shared/ui/calendar';

export interface UseStatisticsCalendarResult {
    open: boolean;
    range: CalendarRange;
    calendarError: string | undefined;
    calendarPosition: { left: number; top: number } | undefined;
    triggerRef: React.RefObject<HTMLButtonElement | null>;
    areaRef: React.RefObject<HTMLDivElement | null>;
    /** Закрывает календарь, сбрасывает ошибку и возвращает фокус на кнопку. */
    close: () => void;
    /** Закрывает календарь без возврата фокуса (для кнопок источника/периода). */
    dismissCalendar: () => void;
    toggleCalendar: () => void;
    setRange: (range: CalendarRange) => void;
    setCalendarError: (error: string | undefined) => void;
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
    const [calendarError, setCalendarError] = useState<string | undefined>();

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
        setCalendarError(undefined);
        triggerRef.current?.focus();
    }

    function toggleCalendar() {
        if (open) {
            close();

            return;
        }
        setRange({ from: null, to: null });
        setCalendarError(undefined);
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
        calendarError,
        calendarPosition,
        triggerRef,
        areaRef,
        close,
        dismissCalendar,
        toggleCalendar,
        setRange,
        setCalendarError,
    };
}
