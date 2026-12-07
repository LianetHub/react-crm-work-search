import type { FC } from 'react';
import { SkeletonBar } from '@/shared/ui/skeleton';
import styles from './settings.module.scss';

interface SettingsSkeletonProps {
  support?: boolean;
}
export const SettingsSkeleton: FC<SettingsSkeletonProps> = ({
  support = false,
}) => (
  <div
    className={`crm-element ${styles.stack}`}
    aria-busy="true"
    aria-label="Загрузка настроек"
  >
    <div className={`crm-element ${styles.panel}`}>
      <SkeletonBar width="45%" height={28} />
      <SkeletonBar width="70%" height={24} />
      {support &&
        [0, 1].map((field) => (
          <div key={field} className={`crm-element ${styles.skeletonField}`}>
            <SkeletonBar width="35%" height={20} />
            <SkeletonBar width="100%" height={48} />
          </div>
        ))}
      {support && <SkeletonBar width="50%" height={24} />}
      <SkeletonBar width="40%" height={44} />
    </div>
    {!support && (
      <div className={`crm-element ${styles.panel}`}>
        <SkeletonBar width="50%" height={28} />
        <SkeletonBar width="100%" height={48} />
        <SkeletonBar width="40%" height={44} />
      </div>
    )}
  </div>
);
