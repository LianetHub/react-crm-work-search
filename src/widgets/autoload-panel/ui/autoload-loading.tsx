import type { FC } from 'react';
import { SkeletonBar } from '@/shared/ui/skeleton';
import styles from './autoload.module.scss';

export const AutoloadLoading: FC = () => (
    <div
        className={`crm-element ${styles.loading}`}
        aria-busy="true"
        aria-label="Загрузка городов"
    >
        {[0, 1, 2, 3].map((row) => (
            <SkeletonBar key={row} height={72} width="100%" />
        ))}
    </div>
);
