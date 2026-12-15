import type { Result, ScheduledCall } from '@/shared/api/contracts';
import { useLayoutEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useToasts } from '@/shared/ui/toasts';
import { formatCallbackReminderDue } from './callback-reminder';

export function useCandidateReminder(
    id: number | undefined,
    owner: string | undefined,
    denied: boolean,
    scheduledAt?: string,
) {
    const cache = useQueryClient();
    const { notify } = useToasts();
    const [openFor, setOpenFor] = useState<number>();
    const activeOwner = useRef(owner);
    useLayoutEffect(() => {
        activeOwner.current = owner;
        return () => {
            activeOwner.current = undefined;
        };
    }, [owner]);
    const call = useQuery({
        queryKey: ['candidates', owner, 'call', id],
        queryFn: () => runtime.services.notifications.call(id!),
        staleTime: 30_000,
        enabled: !scheduledAt && id !== undefined && Boolean(owner) && !denied,
    });
    const save = useMutation({
        onMutate: (input) =>
            cache.cancelQueries({
                queryKey: [
                    'candidates',
                    input.owner,
                    'call',
                    input.candidateId,
                ],
            }),
        mutationFn: (input: {
            candidateId: number;
            owner: string | undefined;
            dueAt: string | null;
        }) => runtime.services.notifications.scheduleCallback(input),
        onSuccess: async (result, input) => {
            if (!input.owner || activeOwner.current !== input.owner) {
                return;
            }
            if (result.kind !== 'ok') {
                notify({
                    title: 'Не удалось сохранить напоминание',
                    text: 'Попробуйте ещё раз.',
                    tone: 'danger',
                    duration: 5000,
                });
                return;
            }
            await cache.cancelQueries({
                queryKey: [
                    'candidates',
                    input.owner,
                    'call',
                    input.candidateId,
                ],
            });
            if (activeOwner.current !== input.owner) {
                return;
            }
            cache.setQueryData(
                ['candidates', input.owner, 'call', input.candidateId],
                result,
            );
            const futureKey = ['scheduled-calls', input.owner, 'upcoming'];
            const dueAt = result.data.dueAt;
            // A confirmed move or cancellation can update the loaded schedule
            // without re-reading every candidate. A new call needs the contact data.
            const future =
                cache.getQueryData<Result<ScheduledCall[]>>(futureKey);
            const moved =
                future?.kind === 'ok'
                    ? future.data.find(
                          (call) => call.candidateId === input.candidateId,
                      )
                    : undefined;
            if (future?.kind === 'ok' && moved) {
                void cache.cancelQueries({ queryKey: futureKey });
                const items = future.data.filter(
                    (call) => call.candidateId !== input.candidateId,
                );
                if (dueAt) {
                    items.push({ ...moved, dueAt });
                }
                cache.setQueryData(futureKey, { kind: 'ok', data: items });
                void cache.invalidateQueries({
                    queryKey: ['scheduled-calls', input.owner, 'today'],
                });
            } else {
                // In-flight pages may already contain the previous call time.
                await cache.cancelQueries({ queryKey: futureKey });
                void cache.invalidateQueries({
                    queryKey: ['scheduled-calls', input.owner],
                });
            }
            void cache.invalidateQueries({
                queryKey: ['notification-events', input.owner],
            });
            setOpenFor((current) =>
                current === input.candidateId ? undefined : current,
            );
            notify({
                title: result.data.dueAt
                    ? 'Напоминание сохранено'
                    : 'Напоминание отменено',
                tone: 'success',
            });
        },
        onError: (_error, input) => {
            if (activeOwner.current !== input.owner) {
                return;
            }
            notify({
                title: 'Не удалось сохранить напоминание',
                tone: 'danger',
                duration: 5000,
            });
        },
    });
    const ready = Boolean(scheduledAt) || call.data?.kind === 'ok';
    const failed =
        (!scheduledAt && call.isError) || (!call.isPending && !ready);
    const dueAt =
        scheduledAt ?? (call.data?.kind === 'ok' ? call.data.data.dueAt : null);
    return {
        reminderVisible: !denied,
        reminderOpen: ready && id !== undefined && openFor === id,
        reminderPending: (!scheduledAt && call.isPending) || save.isPending,
        reminderError: failed ? 'Не удалось загрузить напоминание' : undefined,
        retryReminder: () => void call.refetch(),
        reminderScheduledLabel: dueAt
            ? `Запланирован на ${formatCallbackReminderDue(dueAt)}`
            : undefined,
        openReminder: () => {
            if (ready) {
                setOpenFor(id);
            }
        },
        closeReminder: () => setOpenFor(undefined),
        scheduleCallbackReminder: (next: string | null) => {
            if (id !== undefined && ready && !denied && !save.isPending) {
                save.mutate({ candidateId: id, owner, dueAt: next });
            }
        },
    };
}
