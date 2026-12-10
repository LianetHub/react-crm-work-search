import type { FC } from 'react';
import { PageHeader } from '@/shared/ui/page-header';
import styles from './moderation.module.scss';

interface ModerationHeaderProps {
    skipped: boolean | undefined;
    source: string | undefined;
    name: string | undefined;
}

export const ModerationHeader: FC<ModerationHeaderProps> = ({
    skipped,
    source,
    name,
}) => {
    const queueLabel = skipped ? 'Пропущенные' : 'Очередь';
    const subtitle =
        source && name ? `${queueLabel} / ${source} / ${name}` : queueLabel;

    return (
        <PageHeader
            title="Модерация резюме"
            subtitle={subtitle}
            className={styles.heading}
        />
    );
};
