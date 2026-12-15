import { PageHeader } from '@/shared/ui/page-header';
import { useSearchParams } from 'react-router-dom';
import { NotificationsView } from '@/widgets/notifications-feed';
import { useNotificationsPage } from '../model/use-notifications-page';
import { ScheduledCalls } from './scheduled-calls';
import { Button } from '@/shared/ui/button';
import styles from './calls.module.scss';

function Feed() {
    const view = useNotificationsPage();
    return <NotificationsView {...view} />;
}

export function NotificationsPage() {
    const [params, setParams] = useSearchParams();
    const today = params.get('view') === 'calls';
    return (
        <div className={styles.page}>
            <PageHeader
                className={styles.heading}
                title="Уведомления"
                subtitle={
                    today
                        ? 'Все звонки на текущие сутки по киевскому времени, включая прочитанные напоминания'
                        : 'Новые кандидаты, подписки и напоминания'
                }
            />
            <div
                className={styles.tabs}
                role="group"
                aria-label="Раздел уведомлений"
            >
                <Button
                    variant={today ? 'secondary' : 'primary'}
                    aria-pressed={!today}
                    onClick={() => setParams({})}
                >
                    Уведомления
                </Button>
                <Button
                    variant={today ? 'primary' : 'secondary'}
                    aria-pressed={today}
                    onClick={() => setParams({ view: 'calls' })}
                >
                    Перезвоны сегодня
                </Button>
            </div>
            {today ? <ScheduledCalls /> : <Feed />}
        </div>
    );
}
