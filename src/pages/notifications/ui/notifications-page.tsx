import { PageHeader } from '@/shared/ui/page-header';
import { useSearchParams } from 'react-router-dom';
import { NotificationsView } from '@/widgets/notifications-feed';
import { useNotificationsPage } from '../model/use-notifications-page';
import { useScheduledCalls } from '../model/use-scheduled-calls';
import { ScheduledCalls } from './scheduled-calls';
import { Button } from '@/shared/ui/button';
import styles from './calls.module.scss';

function Feed() {
    const view = useNotificationsPage();
    return <NotificationsView {...view} />;
}

export function NotificationsPage() {
    const [params, setParams] = useSearchParams();
    const view = params.get('view');
    const today = view === 'calls';
    const schedule = useScheduledCalls();
    const { upcoming } = schedule;
    const feed = !today && !upcoming;
    let subtitle = 'Новые кандидаты, подписки и напоминания';
    if (today) {
        subtitle =
            'Все звонки на текущие сутки по киевскому времени, включая прочитанные напоминания';
    }
    if (upcoming) {
        subtitle =
            'Ближайшие звонки идут первыми. Даты и время указаны по Киеву.';
    }
    return (
        <div className={styles.page}>
            <PageHeader
                className={styles.heading}
                title="Уведомления"
                subtitle={subtitle}
            />
            <div
                className={styles.tabs}
                role="group"
                aria-label="Раздел уведомлений"
            >
                <Button
                    variant={feed ? 'primary' : 'secondary'}
                    aria-pressed={feed}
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
                <Button
                    variant={upcoming ? 'primary' : 'secondary'}
                    aria-pressed={upcoming}
                    onClick={() => setParams({ view: 'upcoming' })}
                >
                    Все предстоящие
                </Button>
            </div>
            {feed ? <Feed /> : <ScheduledCalls {...schedule} />}
        </div>
    );
}
