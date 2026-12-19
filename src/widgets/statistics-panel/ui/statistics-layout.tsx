import type { FC, ReactNode } from 'react';
import { PageHeader } from '@/shared/ui/page-header';
import styles from './statistics.module.scss';

interface StatisticsLayoutProps {
    children: ReactNode;
    updating?: boolean;
}

export const StatisticsLayout: FC<StatisticsLayoutProps> = ({
    children,
    updating,
}) => (
    <section
        className={`crm-element crm-section ${styles.page}`}
        data-statistics
        aria-busy={updating || undefined}
    >
        <PageHeader
            title="Статистика"
            subtitle="Результаты обработки по источникам, городам и периодам"
            className={styles.heading}
        />
        {children}
    </section>
);
