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
    const {
        state,
        unread,
        count,
        onTab,
        onReadAll,
        pending = false,
        feedback,
    } = props;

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
            <div className={`crm-element crm-layout ${styles.controls}`}>
                <div
                    className={`crm-element crm-layout ${styles.tabs}`}
                    role="group"
                    aria-label="Уведомления"
                >
                    <Button
                        variant={unread ? 'secondary' : 'primary'}
                        aria-pressed={!unread}
                        onClick={() => onTab(false)}
                    >
                        Все
                    </Button>
                    <Button
                        className={styles.unread}
                        variant={unread ? 'primary' : 'secondary'}
                        aria-pressed={unread}
                        onClick={() => onTab(true)}
                    >
                        Непрочитанные
                        {count != null && (
                            <span
                                className={`crm-element crm-content ${styles.badge}`}
                            >
                                {count}
                            </span>
                        )}
                    </Button>
                </div>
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
                        Прочитать все
                    </Button>
                )}
            </div>
            {feedback && <ToastNotice title={feedback} tone="danger" />}
            {<NotificationContent {...props} {...model} />}
        </section>
    );
}
