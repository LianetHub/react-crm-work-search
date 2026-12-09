import type { FC } from 'react';
import styles from './loading-progress.module.scss';

export const LoadingProgress: FC = () => (
    <span
        className={`crm-element ${styles.progress}`}
        role="progressbar"
        aria-label="Загрузка данных"
    >
        <span className={`crm-element ${styles.progress__bar}`} />
    </span>
);
