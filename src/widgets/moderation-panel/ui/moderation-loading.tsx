import type { FC } from 'react';
import { Skeleton } from '@/shared/ui/skeleton';
import styles from './moderation.module.scss';

export const ModerationLoading: FC = () => {
    return (
        <>
            <div className={`crm-element crm-layout ${styles.desktopLoading}`}>
                <Skeleton variant="card" />
            </div>
            <div
                className={`crm-element crm-layout ${styles.mobileLoading}`}
                aria-busy="true"
                aria-label="Загрузка"
            >
                {Array.from({ length: 8 }, (_, i) => (
                    <span className="crm-element crm-content" key={i} />
                ))}
            </div>
        </>
    );
};
