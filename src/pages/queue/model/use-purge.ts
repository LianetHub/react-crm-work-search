import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { localMidnight, kyivDate, validCalendarDate } from '@/shared/lib';
import { sourceLabel } from '@/features/queue';
import type { Source } from '@/shared/api/contracts';
import { useToasts } from '@/shared/ui/toasts';

export function usePurge(close: () => void) {
    const [sources, setSources] = useState<Source[]>([]);
    const [date, setDate] = useState('');
    const [allTime, setAllTime] = useState(false);
    const [confirm, setConfirm] = useState(false);
    const [busy, setBusy] = useState(false);
    const lock = useRef(false);
    const cache = useQueryClient();
    const { notify } = useToasts();
    const [today] = useState(() => kyivDate(Date.now()));
    const valid = Boolean(
        sources.length &&
        (allTime || (date && date <= today && validCalendarDate(date))),
    );
    function toggle(source: Source) {
        setSources((current) =>
            current.includes(source)
                ? current.filter((s) => s !== source)
                : [...current, source],
        );
    }
    const dateLabel = date.split('-').reverse().join('.');
    const period = allTime
        ? 'за всё время'
        : `с ${dateLabel} включительно по текущий момент (Киев)`;
    async function submit() {
        if (lock.current || !valid) {
            return;
        }
        if (!confirm) {
            setConfirm(true);
            return;
        }
        lock.current = true;
        setBusy(true);
        try {
            const result = await runtime.services.moderation.purge(
                sources,
                allTime ? undefined : localMidnight(date),
            );
            for (const key of [
                'queue',
                'queue-summary',
                'moderation',
                'audit',
                'statistics',
            ]) {
                void cache.invalidateQueries({ queryKey: [key] });
            }
            if (result.kind === 'ok') {
                notify({
                    title: `Удалено резюме: ${result.data}`,
                    tone: 'success',
                });
                close();
            } else {
                notify({
                    title: 'Очистка не подтверждена',
                    text:
                        result.kind === 'error'
                            ? result.message
                            : result.reason,
                    tone: 'danger',
                });
                setConfirm(false);
            }
        } finally {
            setBusy(false);
            lock.current = false;
        }
    }
    return {
        sources,
        toggle,
        date,
        dateLabel,
        setDate,
        today,
        allTime,
        setAllTime,
        confirm,
        back: () => setConfirm(false),
        busy,
        valid,
        submit,
        summary: sources.map(sourceLabel).join(', ') + ', ' + period,
    };
}
