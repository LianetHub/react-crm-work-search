import { Text } from '@/shared/ui/typography';
import { CalendarBlankIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { PageHeader } from '@/shared/ui/page-header';
import type { ActivityViewState } from '../model';
import styles from './activity.module.scss';
import type { ActivityDesktopProps } from '../model/view-props';
import { useActivityView } from '../model/use-activity-view';
import { ActivityContent } from './activity-content';

export type {
    ActivityRowView,
    ActivityDesktopProps,
} from '../model/view-props';

export type { ActivityViewState };

export function ActivityDesktopView(p: ActivityDesktopProps) {
    const model = useActivityView(p);
    const { mobile } = model;

    return (
        <section
            className={`crm-element crm-section ${styles.page}`}
            data-activity
        >
            <PageHeader
                title="История действий"
                subtitle="Кто, когда и как изменял базу резюме и настройки"
                className={styles.heading}
            />
            <div className={`crm-element crm-layout ${styles.filters}`}>
                <Button
                    variant="secondary"
                    onClick={p.onEvent}
                    aria-haspopup="listbox"
                >
                    {p.eventLabel}
                </Button>
                <Button
                    variant={p.today ? 'primary' : 'secondary'}
                    aria-haspopup="dialog"
                    onClick={p.onToday}
                >
                    {p.periodButtonLabel ?? 'Сегодня'}
                </Button>
                <Button
                    variant="secondary"
                    icon={
                        <CalendarBlankIcon
                            className="crm-element crm-icon"
                            size={20}
                        />
                    }
                    onClick={p.onPeriod}
                    aria-haspopup="dialog"
                >
                    Выбрать период
                </Button>
            </div>
            {mobile && (
                <Text
                    as="p"
                    className={`crm-element crm-text ${styles.periodLabel}`}
                >
                    {p.periodLabel ?? 'Сегодня · Europe/Kyiv'}
                </Text>
            )}
            {p.popover}
            {<ActivityContent p={p} model={model} />}
            {p.message}
        </section>
    );
}
