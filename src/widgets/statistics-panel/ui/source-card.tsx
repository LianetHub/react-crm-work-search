import { Title } from '@/shared/ui/typography';
import type { StatisticsMetrics } from '@/shared/api/contracts';
import { columns, keys } from '../model/statistics-display';

export function SourceCard({
    row,
    label,
}: {
    row: StatisticsMetrics;
    label: string;
}) {
    return (
        <article className="crm-element crm-card">
            <Title as="h2" className="crm-element crm-section-title">
                {label}
            </Title>
            <dl className="crm-element crm-definitions">
                {keys.map((key, i) => (
                    <div className="crm-element crm-layout" key={key}>
                        <dt className="crm-element crm-term">{columns[i]}</dt>
                        <dd className="crm-element crm-definition">
                            {row[key]}
                        </dd>
                    </div>
                ))}
            </dl>
        </article>
    );
}
