import { Link } from 'react-router-dom';
import { useScheduledCalls } from '../model/use-scheduled-calls';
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

function CallRow({
    call,
    owner,
    showDate,
}: {
    call: ScheduledCall;
    owner?: string;
    showDate: boolean;
}) {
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
                {showDate && (
                    <span className={styles.date}>
                        {new Date(call.dueAt).toLocaleDateString('ru-RU', {
                            timeZone: 'Europe/Kyiv',
                        })}
                    </span>
                )}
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
                    useKyivTime
                    onClose={reminder.closeReminder}
                    onConfirm={reminder.scheduleCallbackReminder}
                />
            )}
        </article>
    );
}

export function ScheduledCalls({ upcoming }: { upcoming: boolean }) {
    const { data, owner, page, pageSize, query, onPage } =
        useScheduledCalls(upcoming);
    return (
        <section className={styles.page}>
            {upcoming && (
                <div className={styles.refresh}>
                    {query.isFetching && (
                        <span role="status">Проверяем расписание…</span>
                    )}
                    {data && (
                        <Button
                            variant="secondary"
                            disabled={query.isFetching}
                            onClick={() => void query.refetch()}
                        >
                            Обновить
                        </Button>
                    )}
                </div>
            )}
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
                    title={
                        upcoming
                            ? 'Нет предстоящих перезвонов'
                            : 'На сегодня нет перезвонов'
                    }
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
                                owner={owner}
                                showDate={upcoming}
                            />
                        ))}
                    </div>
                    {data.totalPages > 1 && (
                        <Pagination
                            page={page}
                            pageCount={data.totalPages}
                            pageSize={pageSize}
                            onPageChange={onPage}
                        />
                    )}
                </>
            )}
        </section>
    );
}
