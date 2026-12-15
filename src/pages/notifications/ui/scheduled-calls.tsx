import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router-dom';
import { useServiceSession } from '@/app/hooks';
import { runtime } from '@/app/runtime';
import type { ScheduledCall } from '@/shared/api/contracts';
import {
    CallbackReminderDialog,
    useCandidateReminder,
} from '@/features/candidates';
import { Button } from '@/shared/ui/button';
import { Pagination } from '@/shared/ui/pagination';
import { ResultState } from '@/shared/ui/result-state';
import { SkeletonBar } from '@/shared/ui/skeleton';
import styles from './calls.module.scss';

function CallRow({ call, owner }: { call: ScheduledCall; owner?: string }) {
    const reminder = useCandidateReminder(
        call.candidateId,
        owner,
        false,
        call.dueAt,
    );
    const sites: Record<string, string> = {
        work_ua: 'Work.ua',
        robota_ua: 'Robota.ua',
    };
    const site = sites[call.source] ?? call.source;
    return (
        <article className={styles.row}>
            <time className={styles.time} dateTime={call.dueAt}>
                {new Date(call.dueAt).toLocaleTimeString('ru-RU', {
                    hour: '2-digit',
                    minute: '2-digit',
                    timeZone: 'Europe/Kyiv',
                })}
            </time>
            <div className={styles.details}>
                <Link
                    className={styles.name}
                    to={'/app/candidates/' + call.candidateId}
                >
                    {call.fullName || 'Кандидат № ' + call.candidateId}
                </Link>
                <span>
                    {[call.jobTitle, call.city, site]
                        .filter(Boolean)
                        .join(', ')}
                </span>
                {call.phone && (
                    <a
                        className={styles.phone}
                        href={'tel:' + call.phone.replace(/[^+0-9]/g, '')}
                    >
                        {call.phone}
                    </a>
                )}
            </div>
            <div className={styles.actions}>
                <Button
                    variant="secondary"
                    disabled={reminder.reminderPending}
                    onClick={reminder.openReminder}
                >
                    Перенести
                </Button>
                <Button
                    variant="dangerSoft"
                    disabled={reminder.reminderPending}
                    onClick={() => reminder.scheduleCallbackReminder(null)}
                >
                    Отменить
                </Button>
            </div>
            {reminder.reminderOpen && (
                <CallbackReminderDialog
                    initialDueAt={call.dueAt}
                    onClose={reminder.closeReminder}
                    onConfirm={reminder.scheduleCallbackReminder}
                />
            )}
        </article>
    );
}

export function ScheduledCalls() {
    const { profile } = useServiceSession();
    const [params, setParams] = useSearchParams();
    const requested = Number(params.get('page'));
    const page =
        Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
    const query = useQuery({
        queryKey: ['scheduled-calls', profile?.id, page],
        queryFn: () =>
            runtime.services.notifications.scheduled({ page, pageSize: 9 }),
        enabled: !!profile,
        refetchInterval: 60000,
    });
    const result = query.data;
    const data = result?.kind === 'ok' ? result.data : undefined;
    useEffect(() => {
        if (
            page > 1 &&
            ((result?.kind === 'error' && result.status === 404) ||
                (data && !data.items.length))
        ) {
            setParams({ view: 'calls' }, { replace: true });
        }
    }, [page, data, result, setParams]);
    return (
        <section className={styles.page}>
            {query.isPending && <SkeletonBar height={64} />}
            {!query.isPending && !data && (
                <ResultState
                    title="Не удалось загрузить перезвоны"
                    text="Попробуйте ещё раз."
                    actionLabel="Обновить"
                    onAction={() => void query.refetch()}
                />
            )}
            {data && !data.items.length && (
                <ResultState
                    title="На сегодня нет перезвонов"
                    text="Назначьте время звонка в карточке кандидата."
                />
            )}
            {data && data.items.length > 0 && (
                <>
                    <div className={styles.list}>
                        {data.items.map((call) => (
                            <CallRow
                                key={call.candidateId}
                                call={call}
                                owner={profile?.id}
                            />
                        ))}
                    </div>
                    {data.totalPages > 1 && (
                        <Pagination
                            page={page}
                            pageCount={data.totalPages}
                            pageSize={9}
                            onPageChange={(value) =>
                                setParams({
                                    view: 'calls',
                                    page: String(value),
                                })
                            }
                        />
                    )}
                </>
            )}
        </section>
    );
}
