import { candidateRowsStyles as styles } from '@/widgets/candidate-rows/styles';
import { LoadingProgress, SkeletonBar } from '@/shared/ui/skeleton';

export function PageSkeleton({ rows }: { rows: number }) {
    return (
        <div
            className={`crm-element crm-layout ${styles.pageSkeleton}`}
            aria-label="Загрузка страницы кандидатов"
            data-page-skeleton
        >
            <LoadingProgress />
            {Array.from({ length: rows }, (_, index) => (
                <div
                    className={`crm-element crm-layout ${styles.loadingRow}`}
                    key={index}
                >
                    <span
                        className={`crm-element crm-content ${styles.loadingAvatar}`}
                    />
                    <SkeletonBar width="80%" />
                    <SkeletonBar width="70%" />
                    <SkeletonBar width="65%" />
                    <SkeletonBar width="75%" />
                </div>
            ))}
        </div>
    );
}
