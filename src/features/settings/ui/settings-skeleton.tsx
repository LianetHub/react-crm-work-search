import type { FC } from 'react';
import { SkeletonBar } from '@/shared/ui/skeleton';
import styles from './settings.module.scss';

export const SettingsSkeleton: FC = () => (
    <div
        className={`crm-element ${styles.stack}`}
        aria-busy="true"
        aria-label="Загрузка настроек"
    >
        <div className={`crm-element ${styles.panel}`}>
            <SkeletonBar width="45%" height={28} />
            <SkeletonBar width="70%" height={24} />
            <SkeletonBar width="40%" height={44} />
        </div>
        <div className={`crm-element ${styles.panel}`}>
            <SkeletonBar width="50%" height={28} />
            <SkeletonBar width="100%" height={48} />
            <SkeletonBar width="40%" height={44} />
        </div>
    </div>
);
