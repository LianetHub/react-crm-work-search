import { Title } from '@/shared/ui/typography';
import { SkeletonBar } from '@/shared/ui/skeleton';
import type { ReactNode } from 'react';
import { TrashIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import styles from './autoload.module.scss';

export function AutoloadLoading({
    narrow,
    search,
}: {
    narrow: boolean;
    search: ReactNode;
}) {
    return (
        <>
            {narrow && (
                <div className={`crm-element crm-layout ${styles.mobileAdd}`}>
                    <Title as="h2" className="crm-element crm-section-title">
                        Города и источники
                    </Title>
                    {search}
                </div>
            )}
            <div
                className={`crm-element crm-layout ${styles.matrix}`}
                aria-busy="true"
                aria-label="Загрузка настроек"
            >
                {!narrow && (
                    <>
                        <Title
                            as="h2"
                            className="crm-element crm-section-title"
                        >
                            Города и источники
                        </Title>
                        <div
                            className={`crm-element crm-layout ${styles.desktopSearch}`}
                        >
                            {search}
                        </div>
                    </>
                )}
                <table
                    className={`crm-element crm-table ${styles.table}`}
                    aria-label="Загрузка городов"
                >
                    <thead className={`crm-element ${styles.thead}`}>
                        <tr className={`crm-element ${styles.headRow}`}>
                            <th
                                scope="col"
                                className={`crm-element ${styles.headCity}`}
                            >
                                Город
                            </th>
                            <th
                                scope="col"
                                className={`crm-element ${styles.headSource}`}
                            >
                                Work.ua
                            </th>
                            <th
                                scope="col"
                                className={`crm-element ${styles.headSource}`}
                            >
                                Robota.ua
                            </th>
                            <th
                                scope="col"
                                className={`crm-element ${styles.headActions}`}
                                aria-label="Действия"
                            />
                        </tr>
                    </thead>
                    <tbody
                        className={`crm-element crm-table-body ${styles.tbody}`}
                    >
                        {Array.from({ length: 3 }, (_, i) => (
                            <tr
                                className={`crm-element crm-table-row ${styles.city}`}
                                key={i}
                            >
                                <th
                                    scope="row"
                                    className={`crm-element ${styles.cityName}`}
                                >
                                    <SkeletonBar height={28} width={100} />
                                </th>
                                {['work', 'robotaua'].map((source) => (
                                    <td
                                        className={`crm-element ${styles.sourceCell}`}
                                        key={source}
                                    >
                                        <div
                                            className={`crm-element crm-layout ${styles.source}`}
                                        >
                                            {narrow && (
                                                <Title
                                                    as="h3"
                                                    className="crm-element crm-subheading"
                                                >
                                                    {source === 'work'
                                                        ? 'Work.ua'
                                                        : 'Robota.ua'}
                                                </Title>
                                            )}
                                            <div
                                                className={`crm-element crm-layout ${styles.ages}`}
                                            >
                                                {[0, 1].map((n) => (
                                                    <div
                                                        className="crm-element crm-layout"
                                                        key={n}
                                                    >
                                                        <SkeletonBar
                                                            height={20}
                                                            width={72}
                                                        />
                                                        <SkeletonBar
                                                            height={44}
                                                            width="100%"
                                                        />
                                                    </div>
                                                ))}
                                            </div>
                                            <div
                                                className={`crm-element crm-layout ${styles.toggle}`}
                                            >
                                                <SkeletonBar
                                                    width={44}
                                                    height={28}
                                                />
                                                <SkeletonBar
                                                    width={68}
                                                    height={20}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                ))}
                                <td
                                    className={`crm-element ${styles.actionsCell}`}
                                >
                                    <Button
                                        className={styles.remove}
                                        variant="dangerSoft"
                                        aria-label="Удалить город"
                                        icon={
                                            <TrashIcon
                                                className="crm-element crm-icon"
                                                size={20}
                                            />
                                        }
                                        disabled
                                    >
                                        Удалить город
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </>
    );
}
