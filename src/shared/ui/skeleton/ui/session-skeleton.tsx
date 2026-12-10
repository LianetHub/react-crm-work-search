import { Skeleton, SkeletonBar } from './skeleton';
import styles from './session-skeleton.module.scss';

// No role or account details are assumed while the session is being restored.
export function SessionSkeleton() {
    return (
        <div
            className={`crm-element crm-layout ${styles.page}`}
            role="status"
            aria-label="Загрузка приложения"
            aria-busy="true"
        >
            <aside
                className={`crm-element crm-aside ${styles.rail}`}
                aria-hidden="true"
            >
                <SkeletonBar width={172} height={32} />
                {Array.from({ length: 6 }, (_, i) => (
                    <SkeletonBar key={i} width="100%" height={44} />
                ))}
            </aside>
            <div className={`crm-element crm-layout ${styles.main}`}>
                <div className={`crm-element crm-layout ${styles.header}`}>
                    <SkeletonBar width={160} height={24} />
                    <SkeletonBar width={220} height={32} />
                </div>
                <div className={`crm-element crm-layout ${styles.content}`}>
                    <SkeletonBar width={300} height={52} />
                    <SkeletonBar width={420} height={24} />
                    <div className={`crm-element crm-layout ${styles.filters}`}>
                        <SkeletonBar width={212} height={44} />
                        <SkeletonBar width={200} height={44} />
                    </div>
                    <Skeleton variant="list" />
                </div>
            </div>
        </div>
    );
}
