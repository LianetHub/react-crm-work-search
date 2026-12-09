import type {
    ModerationViewProps,
    RejectDialogProps,
    ReviewState,
    RejectState,
} from '@/widgets/moderation-panel';
import {
    sourceLabel,
    buildQueueReview,
    findCachedQueueCandidate,
    parseQueueLocation,
    queueUrl,
} from '@/features/queue';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession, useNavigationGuard } from '@/app/hooks';
import { normalizedPhone } from '@/shared/lib/phone';
import { useToasts } from '@/shared/ui/toasts';

import { ok, type ModerationReview, type Result } from '@/shared/api/contracts';

function resolveBaseReviewState(
    isPending: boolean,
    isError: boolean,
    data: Result<ModerationReview> | undefined,
    review: ModerationReview | undefined,
): ReviewState {
    if (isPending) {
        return 'loading';
    }

    if (data?.kind === 'unavailable') {
        return 'unavailable';
    }

    if (data?.kind === 'error') {
        if (data.status === 404) {
            return 'missing';
        }

        if (data.code === 'network') {
            return 'offline';
        }

        return 'error';
    }

    if (isError) {
        return 'error';
    }

    if (review?.duplicate.kind === 'exact' && review.duplicate.automatic) {
        return 'automatic';
    }

    if (review?.candidate.acceptedAt || review?.candidate.isTrash) {
        return 'conflict';
    }

    return 'ready';
}

export function useModerationPage({ id }: { id: number }) {
    const { notify } = useToasts();

    const { search } = useLocation();

    const navigate = useNavigate();

    const cache = useQueryClient();

    const { profile } = useServiceSession();

    const { register } = useNavigationGuard();

    const selection = useMemo(() => {
        const parsed = parseQueueLocation(search);
        const params = new URLSearchParams(search);

        return {
            ...parsed,
            status:
                params.get('from') === 'skipped'
                    ? ('skipped' as const)
                    : parsed.status,
        };
    }, [search]);

    const detail = useQuery({
        queryKey: [
            'moderation',
            profile?.id,
            id,
            selection.source,
            selection.status,
        ],
        queryFn: async () => {
            const cached = findCachedQueueCandidate(cache, profile?.id, id);

            if (cached) {
                return ok(buildQueueReview(cached.candidate, cached.items));
            }

            return runtime.services.moderation.review(id, selection);
        },
        enabled: profile?.role === 'admin',
        // Import seeds the complete server response; a detail endpoint is unavailable.
        refetchOnMount: new URLSearchParams(search).get('from') !== 'import',
        refetchOnWindowFocus: false,
    });

    const baseReview =
        detail.data?.kind === 'ok' ? detail.data.data : undefined;

    const lastAction = useQuery({
        queryKey: ['audit', profile?.id, 'resume-last-action', id],
        queryFn: () =>
            runtime.services.audit.list({
                objectType: 'resume',
                objectId: id,
                page: 1,
                pageSize: 1,
            }),
        enabled: profile?.role === 'admin' && Boolean(baseReview),
        staleTime: 30_000,
    });

    const action =
        lastAction.data?.kind === 'ok' && !lastAction.isError
            ? lastAction.data.data.items[0]
            : undefined;

    const review = baseReview
        ? {
              ...baseReview,
              lastAction: action
                  ? {
                        actor: action.user?.username ?? '',
                        occurredAt: action.occurredAt,
                        event: action.event,
                    }
                  : null,
          }
        : undefined;

    const [draft, setDraft] = useState<string>();

    const [comment, setComment] = useState('');

    const [operation, setOperation] = useState<ReviewState>();

    const [reject, setReject] = useState<RejectState>();

    const [error, setError] = useState('');

    const phone = draft ?? review?.candidate.phone ?? '';

    const lock = useRef(false);

    const completed = useRef(false);

    const alive = useRef(true);

    useLayoutEffect(() => {
        alive.current = true;

        return () => {
            alive.current = false;
        };
    }, []);

    const dirty = phone !== (review?.candidate.phone ?? '') || Boolean(comment);

    const busy =
        operation === 'saving' ||
        operation === 'skipping' ||
        reject === 'rejecting';

    useLayoutEffect(
        () =>
            register({
                get dirty() {
                    return !completed.current && dirty;
                },
                get busy() {
                    return lock.current;
                },
                subject: 'moderation',
                save: async () => false,
                discard: () => {
                    completed.current = true;
                    setDraft(undefined);
                    setComment('');
                },
            }),
        [register, dirty, busy],
    );

    const base = resolveBaseReviewState(
        detail.isPending,
        detail.isError,
        detail.data,
        review,
    );

    const state = operation ?? base;

    const back = () => navigate(queueUrl(selection));

    const refresh = () => {
        setOperation(undefined);
        void detail.refetch();
    };

    function invalidate() {
        for (const key of [
            'queue',
            'queue-summary',
            'moderation',
            'audit',
            'statistics',
            'candidates',
        ]) {
            void cache.invalidateQueries({
                queryKey: [key],
                refetchType: 'none',
            });
        }
    }

    async function next() {
        if (review?.nextId) {
            navigate(queueUrl(selection, review.nextId), { replace: true });

            return;
        }

        back();
    }

    async function decide(kind: 'approve' | 'reject' | 'skip') {
        if (!review || lock.current) {
            return;
        }

        if (kind === 'approve' && !normalizedPhone(phone)) {
            setOperation('invalid');

            return;
        }

        lock.current = true;
        setError('');

        if (kind === 'reject') {
            setReject('rejecting');
        } else {
            setOperation(kind === 'approve' ? 'saving' : 'skipping');
        }

        try {
            const service = runtime.services.moderation;
            const revision = review.revision;

            function submitDecision() {
                switch (kind) {
                    case 'approve':
                        return service.approve(id, phone, revision);
                    case 'reject':
                        return service.reject(id, revision, comment);
                    default:
                        return service.skip(id, revision);
                }
            }

            const result = await submitDecision();

            if (!alive.current) {
                return;
            }

            lock.current = false;

            if (result.kind === 'ok') {
                function getDecisionTitle(): string {
                    switch (kind) {
                        case 'approve':
                            return 'Резюме одобрено';
                        case 'reject':
                            return 'Резюме отклонено';
                        default:
                            return 'Резюме пропущено';
                    }
                }

                notify({
                    title: getDecisionTitle(),
                    tone: 'success',
                });
                completed.current = true;
                setOperation(undefined);
                setReject(undefined);
                invalidate();
                await next();

                return;
            }

            if (
                result.kind === 'error' &&
                (result.status === 409 || result.status === 404)
            ) {
                setReject(undefined);
                setOperation(result.status === 404 ? 'missing' : 'conflict');
                invalidate();

                return;
            }

            const message =
                result.kind === 'unavailable' ? result.reason : result.message;

            setError(message);

            if (kind === 'reject') {
                setReject('rejecterror');

                return;
            }

            if (
                kind === 'approve' &&
                result.kind === 'error' &&
                result.fields?.phone
            ) {
                setOperation('invalid');

                return;
            }

            setOperation(kind === 'approve' ? 'saveerror' : 'skiperror');
        } catch {
            if (!alive.current) {
                return;
            }

            setError('Проверьте соединение и повторите попытку');

            if (kind === 'reject') {
                setReject('rejecterror');
            } else {
                setOperation(kind === 'approve' ? 'saveerror' : 'skiperror');
            }
        } finally {
            lock.current = false;
        }
    }

    const isPublished =
        Boolean(review?.candidate.acceptedAt) &&
        !(review?.duplicate.kind === 'exact' && review.duplicate.automatic) &&
        !operation;

    const view: ModerationViewProps = {
        state,
        review,
        phone,
        error,
        onPhone: (value) => {
            setDraft(value);

            if (operation === 'invalid' || operation === 'saveerror') {
                setOperation(undefined);
            }
        },
        onBack: back,
        onRetry: refresh,
        onNext: () => void next(),
        onApprove: () => void decide('approve'),
        onReject: () => setReject('confirm'),
        onSkip: () => void decide('skip'),
    };
    const rejection: RejectDialogProps | undefined =
        reject && review
            ? {
                  state: reject,
                  name: review.candidate.fullName || 'Имя не указано',
                  job: review.candidate.jobTitle || 'Должность не указана',
                  source: sourceLabel(review.candidate.source),
                  comment,
                  onComment: setComment,
                  onConfirm: () => void decide('reject'),
                  onClose: () => {
                      if (!lock.current) {
                          setReject(undefined);
                      }
                  },
                  error,
              }
            : undefined;
    const publishedReview = isPublished ? review : undefined;
    const onPublishedBack = () => navigate('/admin/resumes/import');

    return { view, rejection, publishedReview, onPublishedBack };
}
