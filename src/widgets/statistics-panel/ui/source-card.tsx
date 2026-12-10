import { Title } from '@/shared/ui/typography';
import type { Statistics } from '@/shared/api/contracts';
import { columns, keys, sourceLabel } from '../model/statistics-display';

export function SourceCard({ row }: { row: Statistics }) {
    return (
        <article className="crm-element crm-card">
            <Title as="h2" className="crm-element crm-section-title">
                {sourceLabel(row.source)}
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
