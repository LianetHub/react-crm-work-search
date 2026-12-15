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
    queuePage as queuePageOptions,
    queueUrl,
} from '@/features/queue';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession, useNavigationGuard } from '@/app/hooks';
import { normalizedPhone } from '@/shared/lib/phone';
import { useToasts } from '@/shared/ui/toasts';

import {
    ok,
    type Candidate,
    type ModerationReview,
    type Result,
} from '@/shared/api/contracts';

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

    const { register, request: requestNavigation } = useNavigationGuard();
    const [moving, setMoving] = useState(false);
    const [decisionComplete, setDecisionComplete] = useState(false);
    const movingRef = useRef(false);

    const selection = useMemo(() => parseQueueLocation(search), [search]);

    const detail = useQuery({
        queryKey: [
            'moderation',
            profile?.id,
            id,
            selection.source,
            selection.status,
        ],
        queryFn: async () => {
            const result = await runtime.services.moderation.detail(id);
            if (result.kind !== 'ok') {
                return result;
            }
            const cached = findCachedQueueCandidate(cache, profile?.id, id);
            return ok(buildQueueReview(result.data, cached?.items ?? []));
        },
        enabled: profile?.role === 'admin',
        refetchOnMount: true,
        refetchOnWindowFocus: false,
    });

    const queue = useQuery({
        ...queuePageOptions(profile?.id, selection),
        enabled: profile?.role === 'admin',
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

    const queuePage = queue.data?.kind === 'ok' ? queue.data.data : undefined;
    const queueIndex =
        queuePage?.items.findIndex((item) => item.id === id) ?? -1;
    // Retain the original neighbours if refreshing the queue fails after a decision.
    const previousIds = useRef<number[]>([]);
    useLayoutEffect(() => {
        if (queuePage && queueIndex >= 0) {
            previousIds.current = queuePage.items.map((item) => item.id);
        }
    }, [queuePage, queueIndex]);
    const review = baseReview
        ? {
              ...baseReview,
              total: queuePage?.count ?? baseReview.total,
              position:
                  queueIndex >= 0
                      ? (selection.page - 1) * selection.pageSize +
                        queueIndex +
                        1
                      : null,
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
    const [gender, setGender] = useState<Candidate['gender']>();
    const [photo, setPhoto] = useState<File>();
    const [editing, setEditing] = useState(false);
    const [deleting, setDeleting] = useState(false);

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

    const dirty =
        editing ||
        Boolean(photo) ||
        gender !== undefined ||
        phone !== (review?.candidate.phone ?? '');

    const busy =
        operation === 'saving' ||
        operation === 'skipping' ||
        reject === 'rejecting' ||
        moving;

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
                    setPhoto(undefined);
                    setGender(undefined);
                    setEditing(false);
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

    const wrongQueue =
        selection.cityIds?.[0] !== undefined &&
        review !== undefined &&
        (review.candidate.source !== selection.source ||
            review.candidate.searchCityId !== selection.cityIds[0]);
    const state = operation ?? (wrongQueue ? 'conflict' : base);

    const back = () => {
        if (state === 'conflict' || state === 'missing') {
            invalidate();
        }
        navigate(queueUrl(selection));
    };

    const refresh = () => {
        setOperation(undefined);
        void detail.refetch();
    };

    function invalidate() {
        // Drop reads started before a decision, even if they have not returned yet.
        void cache.cancelQueries({ queryKey: ['queue', profile?.id] });
        void cache.cancelQueries({ queryKey: ['queue-summary', profile?.id] });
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
        if (movingRef.current) {
            return;
        }
        movingRef.current = true;
        setMoving(true);
        try {
            const previous = previousIds.current;
            const previousIndex = previous.indexOf(id);
            let pageNumber = selection.page;
            if (state === 'conflict' || state === 'missing') {
                invalidate();
            }
            while (true) {
                const options = queuePageOptions(profile?.id, {
                    ...selection,
                    page: pageNumber,
                });
                const result = await cache.fetchQuery(options);
                if (!alive.current) {
                    return;
                }
                if (result.kind !== 'ok') {
                    if (
                        result.kind === 'error' &&
                        result.status === 404 &&
                        pageNumber > 1
                    ) {
                        navigate(
                            queueUrl({
                                ...selection,
                                page: Math.max(1, pageNumber - 1),
                            }),
                        );
                        return;
                    }
                    notify({
                        title: 'Не удалось перейти к следующему резюме',
                        text:
                            result.kind === 'error'
                                ? result.message
                                : result.reason,
                        tone: 'danger',
                        action: { label: 'Повторить', run: () => void next() },
                    });
                    return;
                }
                const current = result.data;

                const index = current.items.findIndex((item) => item.id === id);
                let nextIndex = 0;
                if (pageNumber === selection.page) {
                    if (index >= 0) {
                        nextIndex = index + 1;
                    } else if (previousIndex >= 0) {
                        // Skip only surviving predecessors. Other operators can remove
                        // more than one earlier record while this card is open.
                        const following = new Set(
                            previous.slice(previousIndex + 1),
                        );
                        const survivor = current.items.findIndex((item) =>
                            following.has(item.id),
                        );
                        if (survivor >= 0) {
                            nextIndex = survivor;
                        } else {
                            const earlier = new Set(
                                previous.slice(0, previousIndex),
                            );
                            nextIndex =
                                current.items.findLastIndex((item) =>
                                    earlier.has(item.id),
                                ) + 1;
                        }
                    }
                }
                const candidate = current.items[nextIndex];
                if (candidate) {
                    navigate(
                        queueUrl(
                            { ...selection, page: pageNumber },
                            candidate.id,
                        ),
                        { replace: true },
                    );
                    return;
                }
                if (pageNumber >= current.totalPages) {
                    notify({ title: 'Конец очереди', tone: 'success' });
                    navigate(
                        queueUrl({
                            ...selection,
                            page: Math.max(1, current.page),
                        }),
                    );
                    return;
                }
                pageNumber += 1;
            }
        } catch {
            if (alive.current) {
                notify({
                    title: 'Не удалось загрузить очередь',
                    tone: 'danger',
                    action: { label: 'Повторить', run: () => void next() },
                });
            }
        } finally {
            movingRef.current = false;
            if (alive.current) {
                setMoving(false);
            }
        }
    }

    async function decide(kind: 'approve' | 'reject' | 'skip') {
        if (
            !review ||
            wrongQueue ||
            detail.isFetching ||
            lock.current ||
            movingRef.current ||
            completed.current
        ) {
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

            function submitDecision() {
                switch (kind) {
                    case 'approve':
                        return service.approve(id, phone, gender, photo);
                    case 'reject':
                        return service.reject(id);
                    default:
                        return service.skip(id);
                }
            }

            if (kind === 'approve' && gender === null && photo) {
                const uploaded = await service.edit(id, { photo });
                if (!alive.current) {
                    return;
                }
                if (uploaded.kind !== 'ok') {
                    setError(
                        uploaded.kind === 'error'
                            ? uploaded.message
                            : uploaded.reason,
                    );
                    setOperation('saveerror');
                    return;
                }
                onSaved(uploaded.data);
                setPhoto(undefined);
            }
            const result =
                kind === 'approve' && gender === null && photo
                    ? await service.approve(id, phone, null)
                    : await submitDecision();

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
                            return 'Резюме удалено';
                    }
                }

                notify({
                    title: getDecisionTitle(),
                    tone: 'success',
                });
                completed.current = true;
                setDecisionComplete(true);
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

    function onSaved(saved: Candidate) {
        if (!alive.current || !review) {
            return;
        }
        invalidate();
        cache.setQueryData(
            ['moderation', profile?.id, id, selection.source, selection.status],
            ok({ ...review, candidate: saved }),
        );
        if (saved.phone !== review.candidate.phone) {
            setDraft(undefined);
        }
        if (saved.gender !== review.candidate.gender) {
            setGender(undefined);
        }
        void queue.refetch();
        void lastAction.refetch();
    }
    const isPublished =
        !selection.cityIds?.length &&
        Boolean(review?.candidate.acceptedAt || review?.candidate.isTrash) &&
        !(review?.duplicate.kind === 'exact' && review.duplicate.automatic) &&
        !operation;

    const view: ModerationViewProps = {
        state,
        review,
        phone,
        gender:
            gender === undefined ? (review?.candidate.gender ?? null) : gender,
        photo,
        onPhoto: setPhoto,
        onGender: (value) =>
            setGender(value === review?.candidate.gender ? undefined : value),
        onEdit: () => setEditing(true),
        error,
        onPhone: (value) => {
            setDraft(value);

            if (operation === 'invalid' || operation === 'saveerror') {
                setOperation(undefined);
            }
        },
        onBack: back,
        onRetry: refresh,
        onNext: () => requestNavigation(() => void next()),
        moving,
        decisionComplete,
        checking: detail.isFetching,
        onApprove: () => void decide('approve'),
        onReject: () => setReject('confirm'),
        onSkip: () => setDeleting(true),
    };
    const rejection: RejectDialogProps | undefined =
        reject && review
            ? {
                  state: reject,
                  name: review.candidate.fullName || 'Имя не указано',
                  job: review.candidate.jobTitle || 'Должность не указана',
                  source: sourceLabel(review.candidate.source),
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

    return {
        view,
        rejection,
        publishedReview,
        onPublishedBack,
        fromQueue: new URLSearchParams(search).get('from') !== 'import',
        editing,
        onSaved,
        closeEdit: () => setEditing(false),
        deleting,
        closeDelete: () => setDeleting(false),
        confirmDelete: () => {
            setDeleting(false);
            void decide('skip');
        },
    };
}
