import { useToasts } from '@/shared/ui/toasts';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession, useNavigationGuard } from '@/app/hooks';
import { messengerTarget, type Messenger } from '@/entities/candidate';
import { ok, type Status } from '@/shared/api/contracts';
import { useSourceAccess } from '@/features/subscriptions';
import { formatCallbackReminderDue } from './callback-reminder';
import { findCachedCandidate } from './find-cached-candidate';
import { usePageLoading } from './use-page-loading';

export function useCandidateCard(id: number | undefined) {
    const { profile } = useServiceSession();
    const { notify: setToast } = useToasts();
    const cache = useQueryClient();
    const { register } = useNavigationGuard();
    const scope = ['candidates', profile?.id];
    const enabled = id !== undefined;
    const detail = useQuery({
        queryKey: [...scope, 'detail', id],
        queryFn: async () => {
            const cached = findCachedCandidate(cache, profile?.id, id!);
            if (cached) {
                return ok(cached);
            }

            return runtime.services.candidates.detail(id!);
        },
        staleTime: 30_000,
        enabled,
    });
    const access = useSourceAccess();
    const denied =
        detail.data?.kind === 'ok' && access.denied(detail.data.data.source);
    const statusKey = [...scope, 'status', id];
    const noteKey = [...scope, 'note', id];
    const status = useQuery({
        queryKey: statusKey,
        queryFn: () => runtime.services.candidates.status(id!),
        staleTime: 30_000,
        enabled,
    });
    const note = useQuery({
        queryKey: noteKey,
        queryFn: () => runtime.services.candidates.note(id!),
        staleTime: 30_000,
        enabled,
        refetchOnWindowFocus: false,
    });
    const [draft, setDraft] = useState<{ id: number; text: string }>();
    const [statusDraft, setStatusDraft] = useState<{
        id: number;
        value: Status;
    }>();
    const [clear, setClear] = useState<{ leave: boolean }>();
    const [reminderOpenFor, setReminderOpenFor] = useState<number>();
    const [scheduledReminder, setScheduledReminder] = useState<{
        id: number;
        label: string;
    }>();
    const viewed = useRef(new Set<number>());
    const savingState = useRef(false);
    const noteReady = !denied && note.data?.kind === 'ok';
    const savedNote = note.data?.kind === 'ok' ? note.data.data : '';
    const value = draft && draft.id === id ? draft.text : savedNote;
    const noteDirty = enabled && noteReady && value !== savedNote;
    const savedStatus =
        status.data?.kind === 'ok' ? (status.data.data ?? 'new') : undefined;
    const displayedStatus =
        statusDraft && statusDraft.id === id ? statusDraft.value : savedStatus;
    const statusDirty = Boolean(
        statusDraft &&
        statusDraft.id === id &&
        statusDraft.value !== savedStatus,
    );
    const dirty = noteDirty || statusDirty;
    const latestStatus = useRef(displayedStatus);
    useLayoutEffect(() => {
        latestStatus.current = displayedStatus;
    }, [displayedStatus]);
    const latest = useRef(value);
    useLayoutEffect(() => {
        latest.current = value;
    }, [value]);
    const setStatus = useMutation({
        mutationFn: ({
            candidateId,
            next,
        }: {
            candidateId: number;
            owner: string | undefined;
            next: Status;
            automatic?: boolean;
            errorDuration?: number;
        }) => runtime.services.candidates.setStatus(candidateId, next),
        onSuccess: (
            result,
            { candidateId, owner, next, automatic, errorDuration },
        ) => {
            if (result.kind === 'ok') {
                // The user can select another candidate while this request is pending.
                // Its response must update the original candidate and account cache.
                cache.setQueryData(
                    ['candidates', owner, 'status', candidateId],
                    result,
                );
                void cache.invalidateQueries({
                    queryKey: ['candidates', owner, 'counts'],
                });
                void cache.invalidateQueries({
                    queryKey: ['candidates', owner, 'list'],
                    refetchType: 'none',
                });
                if (!automatic) {
                    setStatusDraft((current) =>
                        current?.id === candidateId && current.value === next
                            ? undefined
                            : current,
                    );
                }
            } else {
                setToast({
                    title: 'Статус не сохранён',
                    tone: 'danger',
                    duration: errorDuration,
                });
            }
        },
        onError: (_, { errorDuration }) => {
            setToast({
                title: 'Статус не сохранён',
                tone: 'danger',
                duration: errorDuration,
            });
        },
    });
    const save = useMutation({
        mutationFn: (text: string) =>
            runtime.services.candidates.setNote(id!, text),
        onSuccess: (result, submitted) => {
            if (result.kind === 'ok') {
                cache.setQueryData(noteKey, result);
                setDraft((current) =>
                    current && current.id === id && current.text === submitted
                        ? undefined
                        : current,
                );
            } else {
                setToast({
                    title: 'Заметка не сохранена',
                    text: 'Текст остался в поле. Попробуйте ещё раз.',
                    tone: 'danger',
                });
            }
        },
        onError: () => {
            setToast({
                title: 'Заметка не сохранена',
                text: 'Текст остался в поле. Попробуйте ещё раз.',
                tone: 'danger',
            });
        },
    });
    const scheduleReminder = useMutation({
        mutationFn: async (dueAt: string) => {
            if (!id || denied || savedStatus === undefined) {
                return { kind: 'error' as const };
            }

            if (displayedStatus !== 'callback') {
                return { kind: 'error' as const, reason: 'status' as const };
            }

            if (statusDirty || savedStatus !== 'callback') {
                const statusResult = await setStatus.mutateAsync({
                    candidateId: id,
                    owner: profile?.id,
                    next: 'callback',
                    errorDuration: 5000,
                });
                if (statusResult.kind !== 'ok') {
                    return {
                        kind: 'error' as const,
                        reason: 'status' as const,
                    };
                }
            }

            const result =
                await runtime.services.notifications.scheduleCallback({
                    candidateId: id,
                    dueAt,
                });

            return { kind: 'result' as const, result, dueAt };
        },
        onSuccess: (outcome) => {
            if (outcome.kind === 'error') {
                setToast({
                    title: 'Не удалось поставить напоминание',
                    text:
                        outcome.reason === 'status'
                            ? 'Сначала сохраните статус «Перезвон».'
                            : 'Попробуйте ещё раз.',
                    tone: 'danger',
                    duration: 5000,
                });

                return;
            }

            if (outcome.result.kind === 'unavailable') {
                setToast({
                    title: 'Напоминание пока недоступно',
                    text: 'Сервер ещё не принимает уведомления о перезвоне.',
                    tone: 'warning',
                    duration: 5000,
                });

                return;
            }

            if (outcome.result.kind !== 'ok') {
                setToast({
                    title: 'Не удалось поставить напоминание',
                    text:
                        outcome.result.kind === 'error'
                            ? outcome.result.message
                            : 'Попробуйте ещё раз.',
                    tone: 'danger',
                    duration: 5000,
                });

                return;
            }

            const label = `Перезвон запланирован на ${formatCallbackReminderDue(outcome.result.data.dueAt ?? outcome.dueAt)}`;
            setScheduledReminder({ id: id!, label });
            setReminderOpenFor(undefined);
            void cache.invalidateQueries({
                queryKey: ['notification-events', profile?.id],
            });
            setToast({
                title: 'Уведомление о перезвоне поставлено',
                text: label,
                tone: 'success',
            });
        },
        onError: () => {
            setToast({
                title: 'Не удалось поставить напоминание',
                text: 'Попробуйте ещё раз.',
                tone: 'danger',
                duration: 5000,
            });
        },
    });
    const mutateStatus = setStatus.mutate;
    useEffect(() => {
        if (
            !denied &&
            id &&
            detail.data?.kind === 'ok' &&
            status.data?.kind === 'ok' &&
            !status.isFetching &&
            !viewed.current.has(id)
        ) {
            viewed.current.add(id);
            if ((status.data.data ?? 'new') === 'new') {
                mutateStatus({
                    candidateId: id,
                    owner: profile?.id,
                    next: 'viewed',
                    automatic: true,
                });
            }
        }
    }, [
        id,
        profile?.id,
        detail.data,
        status.data,
        status.isFetching,
        mutateStatus,
        denied,
    ]);

    async function saveNow(text = value): Promise<boolean> {
        if (!noteReady || save.isPending) {
            return false;
        }
        const result = await save.mutateAsync(text);

        return result.kind === 'ok';
    }

    async function saveChanges(confirmedClear = false): Promise<boolean> {
        if (
            savingState.current ||
            save.isPending ||
            setStatus.isPending ||
            denied ||
            savedStatus === undefined
        ) {
            return false;
        }
        if (noteDirty && !value.trim() && savedNote.trim() && !confirmedClear) {
            setClear({ leave: false });

            return false;
        }
        const submittedStatus = displayedStatus;
        const submittedNote = value;
        savingState.current = true;
        const results = await Promise.all([
            statusDirty && submittedStatus
                ? setStatus
                      .mutateAsync({
                          candidateId: id!,
                          owner: profile?.id,
                          next: submittedStatus,
                      })
                      .then((result) => result.kind === 'ok')
                      .catch(() => false)
                : Promise.resolve(true),
            noteDirty ? saveNow().catch(() => false) : Promise.resolve(true),
        ]);
        savingState.current = false;
        const complete = results.every(Boolean);
        const unchanged =
            latest.current === submittedNote &&
            latestStatus.current === submittedStatus;
        if (complete) {
            setToast({
                title: 'Изменения сохранены',
                text: unchanged
                    ? undefined
                    : 'Новые изменения ещё не сохранены.',
                tone: 'success',
            });
        } else {
            if (statusDirty && results[0]) {
                setToast({ title: 'Статус сохранён', tone: 'success' });
            }
            if (noteDirty && results[1]) {
                setToast({ title: 'Заметка сохранена', tone: 'success' });
            }
        }

        return complete && unchanged;
    }
    // Register before paint: a browser Back immediately after typing must see the new draft.
    useLayoutEffect(() =>
        register({
            dirty,
            busy: save.isPending || setStatus.isPending,
            subject: 'changes',
            clearRequired: !value.trim() && Boolean(savedNote.trim()),
            save: () => saveChanges(true),
            discard: () => {
                setDraft(undefined);
                setStatusDraft(undefined);
            },
        }),
    );
    const candidate =
        !denied && detail.data?.kind === 'ok' ? detail.data.data : undefined;

    async function copy() {
        if (!candidate?.phone) {
            setToast({ title: 'Телефон не указан', tone: 'danger' });

            return;
        }
        try {
            await navigator.clipboard.writeText(candidate.phone);
            setToast({ title: 'Номер телефона скопирован', tone: 'success' });
        } catch {
            setToast({
                title: 'Не удалось скопировать',
                text: 'Выделите номер и скопируйте вручную.',
                tone: 'danger',
            });
        }
    }

    function contact(service: Messenger) {
        const target = messengerTarget(candidate?.phone ?? null, service);
        if ('error' in target) {
            setToast({
                title: target.error,
                text: 'Проверьте номер телефона в резюме.',
                tone: 'danger',
            });

            return;
        }
        if (service === 'viber') {
            window.location.href = target.url;
        } else {
            const tab = window.open('about:blank', '_blank');
            if (!tab) {
                setToast({
                    title: 'Не удалось открыть мессенджер',
                    text: 'Браузер заблокировал новое окно. Разрешите открытие или скопируйте номер.',
                    tone: 'danger',
                });

                return;
            }
            tab.opener = null;
            tab.location.href = target.url;
        }
    }

    function resolveDetailIssue(): string {
        if (detail.data?.kind === 'unavailable') {
            return 'Получение карточки пока недоступно на сервере';
        }
        if (detail.data?.kind === 'error' && detail.data.status === 404) {
            return 'Кандидат не найден';
        }
        if (detail.data?.kind === 'error' && detail.data.status === 403) {
            return 'Нет доступа к кандидату';
        }

        return 'Не удалось загрузить карточку';
    }

    const issue = resolveDetailIssue();
    const pending =
        enabled && (detail.isPending || status.isPending || note.isPending);
    const loading = usePageLoading(pending, true);

    return {
        id,
        candidate,
        loading: pending || loading,
        issue: denied ? 'Нет доступа к кандидату' : issue,
        status: displayedStatus,
        statusPending: setStatus.isPending || status.data?.kind !== 'ok',
        value,
        noteReady,
        saveDisabled: denied || savedStatus === undefined,
        dirty,
        noteDirty,
        statusDirty,
        saving: save.isPending || setStatus.isPending,
        clear,
        saveChanges,
        hasFeedback: !noteReady || status.data?.kind !== 'ok',
        noteIssue: noteReady
            ? undefined
            : 'Не удалось загрузить заметку. Редактирование отключено, чтобы не перезаписать неизвестный текст.',
        statusIssue:
            status.data?.kind === 'ok'
                ? undefined
                : 'Не удалось загрузить статус.',
        onNote: (text: string) => setDraft({ id: id!, text }),
        onStatus: (next: Status) => {
            setStatusDraft({ id: id!, value: next });
            if (next !== 'callback') {
                setReminderOpenFor(undefined);
            }
        },
        onSave: () => {
            void saveChanges().catch(() => {});
        },
        cancelClear: () => setClear(undefined),
        confirmClear: async () => {
            setClear(undefined);
            setDraft({ id: id!, text: '' });
            latest.current = '';

            return saveChanges(true);
        },
        copy,
        contact,
        reminderVisible: displayedStatus === 'callback',
        reminderOpen: reminderOpenFor === id,
        reminderPending: scheduleReminder.isPending,
        reminderScheduledLabel:
            scheduledReminder && scheduledReminder.id === id
                ? scheduledReminder.label
                : undefined,
        openReminder: () => {
            if (id !== undefined) {
                setReminderOpenFor(id);
            }
        },
        closeReminder: () => setReminderOpenFor(undefined),
        scheduleCallbackReminder: (dueAt: string) => {
            scheduleReminder.mutate(dueAt);
        },
        retry: () => {
            void detail.refetch();
            void status.refetch();
            void note.refetch();
        },
        retryNote: () => void note.refetch(),
        retryStatus: () => void status.refetch(),
    };
}
export type CandidateCardModel = ReturnType<typeof useCandidateCard>;
