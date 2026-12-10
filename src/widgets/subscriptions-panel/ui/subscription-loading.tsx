import type { FC } from 'react';
import { Title } from '@/shared/ui/typography';
import { SkeletonBar } from '@/shared/ui/skeleton';
import styles from './subscriptions.module.scss';

export const SubscriptionLoading: FC = () => {
    return (
        <>
            <div
                className={`crm-element crm-layout ${styles.cards}`}
                aria-busy="true"
                aria-label="Загрузка подписок"
            >
                {['Work.ua', 'Robota.ua'].map((source) => (
                    <article
                        key={source}
                        className={`crm-element crm-card ${styles.card}`}
                    >
                        <div
                            className={`crm-element crm-layout ${styles.cardHeader}`}
                        >
                            <Title
                                as="h2"
                                className={`crm-element crm-section-title ${styles.cardTitle}`}
                            >
                                {source}
                            </Title>
                            <SkeletonBar height={32} width={112} />
                        </div>
                        <SkeletonBar height={28} />
                        <SkeletonBar height={20} />
                        <SkeletonBar height={20} />
                        <SkeletonBar height={44} width="100%" />
                    </article>
                ))}
            </div>
            <section
                className={`crm-element crm-section ${styles.summary}`}
                aria-busy="true"
            >
                <Title
                    as="h2"
                    className={`crm-element crm-section-title ${styles.summaryTitle}`}
                >
                    Ваш доступ к базе
                </Title>
                <SkeletonBar height={24} />
                <SkeletonBar height={20} />
            </section>
        </>
    );
};
