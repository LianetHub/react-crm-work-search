import { ArrowLeftIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { PageHeader } from '@/shared/ui/page-header';
import type { CandidateCardHeaderProps } from '../model';
import styles from './candidate-card.module.scss';

export function CandidateCardHeader({
    name,
    source,
    onBack,
    accessLabel,
}: CandidateCardHeaderProps) {
    const subtitle = source
        ? `Кандидаты / ${source} / ${name}`
        : `Кандидаты / ${name}`;

    return (
        <>
            <PageHeader
                title="Карточка кандидата"
                subtitle={subtitle}
                className={styles.heading}
            />
            <div className={`crm-element crm-layout ${styles.actions}`}>
                <Button
                    variant="secondary"
                    icon={
                        <ArrowLeftIcon
                            className="crm-element crm-icon"
                            size={20}
                        />
                    }
                    onClick={onBack}
                >
                    К списку
                </Button>
                <div className={`crm-element crm-layout ${styles.badges}`}>
                    {source && (
                        <span
                            className={`crm-element crm-content ${styles.badge}`}
                        >
                            {source}
                        </span>
                    )}
                    {accessLabel && (
                        <span
                            className={`crm-element crm-content ${styles.badge} ${styles.access}`}
                        >
                            {accessLabel}
                        </span>
                    )}
                </div>
            </div>
        </>
    );
}
