import type { FC } from 'react';
import { MapPinIcon } from '@phosphor-icons/react';
import styles from './autoload.module.scss';

export const RegionMap: FC = () => (
    <div className={styles.map} aria-hidden="true">
        <svg viewBox="0 0 200 128" fill="none" className={styles.mapPaper}>
            <ellipse
                cx="100"
                cy="111"
                rx="76"
                ry="7"
                fill="var(--color-subtle)"
            />
            <path
                d="M37 50 80 38 122 50 163 38 181 100 126 116 74 101 19 116Z"
                fill="var(--color-accent-soft)"
                stroke="var(--color-selection)"
                strokeLinejoin="round"
                strokeWidth="3"
            />
            <path
                d="M80 38 122 50 126 116 74 101Z"
                fill="var(--color-selection)"
            />
            <path
                d="M31 72 57 65 67 83 25 94Z M142 45 163 39 170 63 152 68Z"
                fill="var(--color-success)"
                opacity=".18"
            />
            <path
                d="M35 61 74 101 M66 43 41 110 M24 96 76 81 125 95 175 80 M78 57 124 70 167 57 M94 107 109 66 M139 46 159 106"
                stroke="var(--color-surface)"
                strokeWidth="5"
            />
            <path
                d="M80 38 74 101 M122 50 126 116"
                stroke="currentColor"
                opacity=".15"
            />
            <path
                d="M47 88C58 67 76 99 100 76"
                stroke="currentColor"
                strokeDasharray="3 5"
                strokeLinecap="round"
                strokeWidth="2"
            />
            <circle
                cx="47"
                cy="88"
                r="5"
                fill="currentColor"
                stroke="var(--color-surface)"
                strokeWidth="2"
            />
            <ellipse
                cx="100"
                cy="76"
                rx="12"
                ry="4"
                fill="currentColor"
                opacity=".24"
            />
            <path
                d="M51 18v12m-6-6h12m94-10v8m-4-4h8m31 45v10m-5-5h10"
                stroke="currentColor"
                opacity=".5"
                strokeWidth="2"
                strokeLinecap="round"
            />
        </svg>
        <MapPinIcon className={styles.pin} weight="fill" size={72} />
    </div>
);
