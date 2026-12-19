import { useLocation } from 'react-router-dom';
import { useState, type FC, type ReactNode } from 'react';
import { useServiceSession } from '@/app/hooks';
import { Button } from '@/shared/ui/button';
import { StatisticsView, StatisticsLayout } from '@/widgets/statistics-panel';
import { sections, type Section } from '../model/parser-display';
import { ParserReport } from './parser-report';
import { ParserInstances } from './parser-instances';
import { RobotaAccounts } from './robota-accounts';
import { useStatisticsPage } from '../model/use-statistics-page';
import styles from './parsers.module.scss';

export const StatisticsPage: FC = () => {
    const location = useLocation();
    const { profile } = useServiceSession();
    const [selected, setSelected] = useState<Section>('resumes');
    const allowed = profile?.canManageParsers === true;
    const active = allowed ? selected : 'resumes';
    const navigation = allowed && (
        <div
            className={`crm-element crm-layout ${styles.tabs}`}
            role="group"
            aria-label="Раздел статистики"
        >
            {sections.map(({ value, label }) => (
                <Button
                    key={value}
                    variant={active === value ? 'primary' : 'secondary'}
                    aria-pressed={active === value}
                    onClick={() => setSelected(value)}
                >
                    {label}
                </Button>
            ))}
        </div>
    );

    if (active === 'resumes') {
        return (
            <StatisticsRequest search={location.search}>
                {navigation}
            </StatisticsRequest>
        );
    }

    return (
        <StatisticsLayout key={profile?.id}>
            {navigation}
            {active === 'report' && <ParserReport />}
            {active === 'instances' && <ParserInstances />}
            {active === 'accounts' && <RobotaAccounts />}
        </StatisticsLayout>
    );
};

interface StatisticsRequestProps {
    search: string;
    children: ReactNode;
}
const StatisticsRequest: FC<StatisticsRequestProps> = ({
    search,
    children,
}) => {
    const view = useStatisticsPage({ search });

    return (
        <StatisticsLayout updating={view.updating}>
            {children}
            <StatisticsView {...view} />
        </StatisticsLayout>
    );
};
