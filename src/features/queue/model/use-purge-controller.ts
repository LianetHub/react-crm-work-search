import type { PurgeState } from './purge-types';
import { useToasts } from '@/shared/ui/toasts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { runtime } from '@/app/runtime';
import type { PurgePreview, Result, Source } from '@/shared/api/contracts';

export function usePurgeController({
    sources,
    onClose,
    onDone,
}: {
    sources: readonly Source[];
    onClose: () => void;
    onDone: () => void;
}) {
    const { notify } = useToasts();

    const [state, setState] = useState<PurgeState>('preview');

    const [preview, setPreview] = useState<PurgePreview>();

    const [message, setMessage] = useState('');

    const mounted = useRef(true);
    const locked = useRef(false);
    const generation = useRef(0);

    const blocker = useBlocker(() => locked.current);

    useEffect(() => {
        if (blocker.state === 'blocked') {
            blocker.reset();
        }
    }, [blocker]);

    useEffect(() => {
        const unload = (e: BeforeUnloadEvent) => {
            if (locked.current) {
                e.preventDefault();
                e.returnValue = '';
            }
        };
        window.addEventListener('beforeunload', unload);

        return () => window.removeEventListener('beforeunload', unload);
    }, []);

    const fail = useCallback(
        (
            result: Exclude<Result<unknown>, { kind: 'ok' }>,
            previewFailed = false,
        ) => {
            setState(
                result.kind === 'unavailable' ? 'unavailable' : 'purge-error',
            );

            function getFailureMessage() {
                if (result.kind === 'unavailable') {
                    return result.reason;
                }
                if (previewFailed) {
                    return 'Не удалось рассчитать объём очистки. Повторите проверку.';
                }

                return 'Не удалось очистить выгрузку. Проверьте объём перед повтором.';
            }

            setMessage(getFailureMessage());
        },
        [],
    );

    const loadPreview = useCallback(
        async (conflict = false) => {
            const request = ++generation.current;
            locked.current = true;
            try {
                const result = await runtime.services.moderation.previewPurge({
                    sources,
                });
                if (!mounted.current || request !== generation.current) {
                    return;
                }
                if (result.kind === 'ok') {
                    setPreview(result.data);
                    setState(conflict ? 'conflict' : 'confirm');
                } else {
                    fail(result, true);
                }
            } catch {
                if (mounted.current && request === generation.current) {
                    setState('purge-error');
                    setMessage(
                        'Не удалось рассчитать объём очистки. Повторите проверку.',
                    );
                }
            } finally {
                if (request === generation.current) {
                    locked.current = false;
                }
            }
        },
        [sources, fail],
    );

    async function review(conflict = false) {
        setState('preview');
        setMessage('');
        setPreview(undefined);
        await loadPreview(conflict);
    }

    useEffect(() => {
        mounted.current = true;
        void loadPreview();

        return () => {
            mounted.current = false;
            generation.current++;
        };
    }, [loadPreview]);

    async function confirm() {
        if (locked.current) {
            return;
        }
        if (state === 'purge-error') {
            await review();

            return;
        }
        if (!preview?.count || !['confirm', 'conflict'].includes(state)) {
            return;
        }
        locked.current = true;
        setState('purging');
        setMessage('');
        try {
            const result = await runtime.services.moderation.purge({
                sources,
                confirmationToken: preview.token,
            });
            if (!mounted.current) {
                return;
            }
            if (result.kind === 'ok') {
                notify({ title: 'Выгрузка очищена', tone: 'success' });
                onDone();
                onClose();
            } else if (result.kind === 'error' && result.status === 409) {
                await review(true);
            } else {
                fail(result);
            }
        } catch {
            if (mounted.current) {
                setState('purge-error');
                setMessage(
                    'Не удалось очистить выгрузку. Проверьте объём перед повтором.',
                );
            }
        } finally {
            locked.current = false;
        }
    }

    return { state, preview, message, locked, confirm };
}
