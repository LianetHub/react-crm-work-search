import { useEffect, useRef, useState } from 'react';
import { useAnchoredPanel } from '@/app/use-anchored-panel';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { kyivDate, validCalendarDate } from '@/shared/lib/statistics-period';

export interface UseStatisticsCalendarResult {
  open: boolean;
  date: string;
  calendarError: string | undefined;
  calendarPosition: { left: number; top: number } | undefined;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  areaRef: React.RefObject<HTMLDivElement | null>;
  /** Закрывает календарь, сбрасывает ошибку и возвращает фокус на кнопку. */
  close: () => void;
  /** Закрывает календарь без возврата фокуса (для кнопок источника/периода). */
  dismissCalendar: () => void;
  toggleCalendar: (selectionDate?: string | null) => void;
  setDate: (date: string) => void;
  setCalendarError: (error: string | undefined) => void;
}

interface UseStatisticsCalendarOptions {
  initialOpen?: boolean;
  selectionDate?: string | null;
  now: string;
}

export function useStatisticsCalendar({
  initialOpen = false,
  selectionDate,
  now,
}: UseStatisticsCalendarOptions): UseStatisticsCalendarResult {
  const narrow = useNarrowViewport();
  const [open, setOpen] = useState(initialOpen);
  const [date, setDate] = useState(
    validCalendarDate(selectionDate ?? '') &&
      (selectionDate ?? '') <= kyivDate(now)
      ? selectionDate!
      : kyivDate(now),
  );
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

  function toggleCalendar(currentSelectionDate?: string | null) {
    if (open) {
      close();
      return;
    }
    setDate(
      validCalendarDate(currentSelectionDate ?? '') &&
        (currentSelectionDate ?? '') <= kyivDate(now)
        ? currentSelectionDate!
        : kyivDate(now),
    );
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
    date,
    calendarError,
    calendarPosition,
    triggerRef,
    areaRef,
    close,
    dismissCalendar,
    toggleCalendar,
    setDate,
    setCalendarError,
  };
}
