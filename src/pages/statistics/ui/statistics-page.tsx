import { useLocation } from 'react-router-dom';
import { StatisticsView } from '@/widgets/statistics-panel';
import { useStatisticsPage } from '../model/use-statistics-page';

export function StatisticsPage() {
    const location = useLocation();

    return <StatisticsRequest search={location.search} />;
}

function StatisticsRequest({ search }: { search: string }) {
    const view = useStatisticsPage({ search });

    return <StatisticsView {...view} />;
}
