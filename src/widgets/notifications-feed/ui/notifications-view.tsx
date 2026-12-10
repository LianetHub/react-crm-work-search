import { Pagination } from '@/shared/ui/pagination';
import { Text, Title } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import { CheckIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { PageHeader } from '@/shared/ui/page-header';
import styles from './notifications.module.scss';
import type { NotificationsViewProps } from '../model/types';
import { useNotificationsView } from '../model/use-notifications-view';
import { NotificationContent } from './notification-content';

export type {
    NotificationRowView,
    NotificationGroupView,
    NotificationViewState,
} from '../model/types';

export function NotificationsView(props: NotificationsViewProps) {
    const { state, count, onReadAll, pending = false, feedback } = props;

    const model = useNotificationsView(props);
    const { narrow } = model;

    return (
        <section
            className={`crm-element crm-section ${styles.page}`}
            data-notifications
        >
            <PageHeader
                title="Уведомления"
                subtitle="Новые кандидаты и события ваших подписок"
                className={styles.heading}
            />
            {props.notices?.map((notice) => (
                <div key={notice.key} className={styles.controls}>
                    <Text>{notice.text}</Text>
                    <Button
                        variant="secondary"
                        pending={notice.pending}
                        onClick={notice.onOpen}
                    >
                        {notice.action}
                    </Button>
                </div>
            ))}
            <Title as="h2">Напоминания о звонках</Title>
            <div className={`crm-element crm-layout ${styles.controls}`}>
                {state === 'ready' && (count ?? 0) > 0 && (
                    <Button
                        className={styles.readAll}
                        variant="secondary"
                        icon={
                            <CheckIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        }
                        pending={pending}
                        pendingLabel={
                            narrow ? 'Отмечаем прочитанными…' : undefined
                        }
                        onClick={onReadAll}
                    >
                        Прочитать на странице
                    </Button>
                )}
            </div>
            {feedback && <ToastNotice title={feedback} tone="danger" />}
            {<NotificationContent {...props} {...model} />}
            {props.onPage && (
                <Pagination
                    page={props.page ?? 1}
                    pageCount={props.pageCount ?? 1}
                    pageSize={9}
                    onPageChange={props.onPage}
                    disabled={pending}
                />
            )}
        </section>
    );
}
