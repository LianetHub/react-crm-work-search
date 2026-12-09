import { Title } from '@/shared/ui/typography';
import { SkeletonBar, SkeletonTable } from '@/shared/ui/skeleton';
import styles from './activity.module.scss';

export function ActivityLoading({ mobile }: { mobile: boolean }) {
    return (
        <>
            {mobile ? (
                <>
                    <Title as="h2" className="crm-element crm-section-title">
                        Журнал операций
                    </Title>
                    <div
                        className={`crm-element crm-layout ${styles.cards}`}
                        aria-busy="true"
                        aria-label="Загрузка журнала"
                    >
                        {Array.from({ length: 6 }, (_, i) => (
                            <article className="crm-element crm-card" key={i}>
                                <SkeletonBar height={20} />
                                <SkeletonBar height={20} />
                                <SkeletonBar height={24} />
                                <SkeletonBar height={40} />
                                <SkeletonBar height={16} />
                            </article>
                        ))}
                    </div>
                    <SkeletonBar height={20} />
                    <SkeletonBar width="100%" height={44} />
                </>
            ) : (
                <div
                    className={`crm-element crm-layout ${styles.panel}`}
                    aria-busy="true"
                    aria-label="Загрузка журнала"
                >
                    <Title as="h2" className="crm-element crm-section-title">
                        Журнал операций
                    </Title>
                    <div
                        className={`crm-element crm-layout ${styles.tableViewport}`}
                    >
                        <SkeletonTable
                            widths={[230, 230, 280, 480]}
                            columns={[
                                'Дата и время',
                                'Сотрудник',
                                'Действие',
                                'Объект / изменение',
                            ]}
                            rows={6}
                        />
                    </div>
                    <div
                        className={`crm-element crm-layout ${styles.pagination}`}
                    >
                        <SkeletonBar width={172} height={20} />
                        <SkeletonBar width={252} height={44} />
                    </div>
                </div>
            )}
        </>
    );
}
