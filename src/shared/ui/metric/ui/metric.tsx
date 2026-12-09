import { Text } from '@/shared/ui/typography';
import type { FC, ReactNode } from 'react';
import styles from './metric.module.scss';

export interface MetricProps {
    label: string;
    value: ReactNode;
    note: string;
}

export const Metric: FC<MetricProps> = ({
    label,
    value,
    note,
}: MetricProps) => {
    return (
        <div className={`crm-element crm-layout ${styles.metric}`}>
            <Text
                as="p"
                className={`crm-element crm-text ${styles.metric__label}`}
            >
                {label}
            </Text>
            <Text
                as="p"
                className={`crm-element crm-text ${styles.metric__value}`}
            >
                {value}
            </Text>
            <Text
                as="p"
                className={`crm-element crm-text ${styles.metric__note}`}
            >
                {note}
            </Text>
        </div>
    );
};
