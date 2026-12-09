import { useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useNavigationGuard, useServiceSession } from '@/app/hooks';
import { parseResumeLink } from '@/shared/lib/resume-link';
import { normalizedPhone } from '@/shared/lib/phone';
import type { Candidate } from '@/shared/api/contracts';
import { buildQueueReview, seedQueueReview } from '@/features/queue';
import type { ImportViewProps } from '@/widgets/import-panel';

export function useResumeImport(): ImportViewProps {
    const navigate = useNavigate();
    const cache = useQueryClient();
    const guard = useNavigationGuard();
    const { profile } = useServiceSession();
    const [url, setUrl] = useState('');
    const [phone, setPhone] = useState('');
    const [state, setState] = useState<ImportViewProps['state']>('link');
    const [created, setCreated] = useState<Candidate>();
    const [preparedUrl, setPreparedUrl] = useState('');
    const [error, setError] = useState('');
    const lock = useRef(false);
    const alive = useRef(true);
    const completed = useRef(false);
    const dirty = Boolean(url.trim() || phone);

    useLayoutEffect(() => {
        alive.current = true;

        return () => {
            alive.current = false;
        };
    }, []);
    useLayoutEffect(
        () =>
            guard.register({
                get dirty() {
                    return !completed.current && dirty;
                },
                get busy() {
                    return lock.current;
                },
                subject: 'import',
                save: async () => false,
                discard: () => {
                    completed.current = true;
                },
            }),
        [guard, dirty],
    );

    function prepare() {
        if (lock.current) {
            return;
        }
        if (!parseResumeLink(url)) {
            setState('invalid');

            return;
        }
        completed.current = false;
        setCreated(undefined);
        setPreparedUrl(url);
        setError('');
        setState('direct');
    }

    async function add() {
        if (lock.current || url !== preparedUrl) {
            return;
        }
        const link = parseResumeLink(url);
        if (!link) {
            setState('invalid');

            return;
        }
        if (!normalizedPhone(phone)) {
            setState('phoneinvalid');

            return;
        }
        lock.current = true;
        setState('adding');
        setError('');
        try {
            const result = await runtime.services.import.importResume({
                source: link.source,
                externalId: link.externalId,
                phone,
            });
            if (!alive.current) {
                return;
            }
            if (result.kind !== 'ok') {
                setError(
                    result.kind === 'unavailable'
                        ? result.reason
                        : result.message,
                );
                setState(
                    result.kind === 'error' && result.fields?.phone
                        ? 'phoneinvalid'
                        : 'adderror',
                );

                return;
            }
            completed.current = true;
            setCreated(result.data.candidate);
            setState('success');
            for (const key of [
                'candidates',
                'queue',
                'queue-summary',
                'moderation',
                'audit',
                'statistics',
            ]) {
                void cache.invalidateQueries({
                    queryKey: [key],
                    refetchType: 'none',
                });
            }
        } catch {
            if (alive.current) {
                setError('Проверьте соединение и повторите попытку');
                setState('adderror');
            }
        } finally {
            lock.current = false;
        }
    }

    return {
        state,
        url,
        phone,
        candidate: created,
        error,
        stale: Boolean(preparedUrl && preparedUrl !== url),
        onUrl: (value) => {
            setUrl(value);
            completed.current = false;
            if (state === 'invalid') {
                setState('link');
            }
        },
        onPhone: (value) => {
            setPhone(value);
            if (state === 'phoneinvalid' || state === 'adderror') {
                setState('direct');
            }
        },
        onLoad: prepare,
        onAdd: () => void add(),
        onCancel: () => {
            if (lock.current) {
                return;
            }
            guard.request(() => {
                completed.current = false;
                setUrl('');
                setPhone('');
                setCreated(undefined);
                setPreparedUrl('');
                setError('');
                setState('link');
            });
        },
        onOpen: () => {
            if (!created) {
                return;
            }
            seedQueueReview(
                cache,
                profile?.id,
                created.id,
                'all',
                'pending',
                buildQueueReview(created, [created]),
            );
            navigate(`/admin/resumes/${created.id}?from=import`);
        },
    };
}
