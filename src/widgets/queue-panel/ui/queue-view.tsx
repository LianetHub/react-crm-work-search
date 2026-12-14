import { CandidateCityFilter } from '@/features/candidates';
import { Text } from '@/shared/ui/typography';
import { PlusIcon, ArrowRightIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Metric } from '@/shared/ui/metric';
import { SkeletonBar } from '@/shared/ui/skeleton';
import { Pagination } from '@/shared/ui/pagination';
import { SelectField } from '@/shared/ui/select-field';
import { PageHeader } from '@/shared/ui/page-header';
import { QUEUE_PAGE_SIZES, sourceLabel } from '@/features/queue';
import styles from './queue.module.scss';
import type { QueueViewProps } from '../model/view-props';
import { useQueueView } from '../model/use-queue-view';
import { QueueContent } from './queue-content';

export function QueueView(props: QueueViewProps) {
    const { state, location, rows, count, pageCount, summary, onAdd } = props;

    const model = useQueueView(props);
    const { skipped, change } = model;

    const footer = (
        <div className={`crm-element crm-layout ${styles.footer}`}>
            <Text as="p" className="crm-element crm-text">
                {(location.page - 1) * location.pageSize + 1}–
                {(location.page - 1) * location.pageSize + rows.length} из{' '}
                {count} {skipped ? 'пропущенных' : 'резюме'}
            </Text>
            <div className={`crm-element crm-layout ${styles.pagination}`}>
                <Pagination
                    page={location.page}
                    pageSize={location.pageSize}
                    pageSizes={QUEUE_PAGE_SIZES}
                    pageCount={pageCount}
                    onPageChange={(page) => change({ page })}
                    onPageSizeChange={(pageSize) => change({ pageSize })}
                />
            </div>
            <Button
                className={styles.add}
                variant="primary"
                icon={<PlusIcon className="crm-element crm-icon" size={20} />}
                onClick={onAdd}
            >
                Добавить по ссылке
            </Button>
        </div>
    );

    return (
        <section
            className={`crm-element crm-section ${styles.page}`}
            data-queue
        >
            <PageHeader
                title="Обработка резюме"
                subtitle="Проверяйте новые резюме и пополняйте клиентскую базу"
                className={styles.heading}
            />
            <div className={styles.controls}>
                <div
                    className={styles.folders}
                    role="group"
                    aria-label="Раздел резюме"
                >
                    {(['pending', 'accepted', 'trash'] as const).map(
                        (status) => (
                            <Button
                                key={status}
                                aria-pressed={location.status === status}
                                variant={
                                    location.status === status
                                        ? 'primary'
                                        : 'secondary'
                                }
                                onClick={() => change({ status })}
                            >
                                {
                                    {
                                        pending: 'На проверке',
                                        accepted: 'Одобренные',
                                        trash: 'Корзина',
                                    }[status]
                                }
                            </Button>
                        ),
                    )}
                </div>
                <div className={styles.mode}>
                    <CandidateCityFilter
                        hideLabel={false}
                        value={location.cityIds}
                        onChange={(cityIds) => change({ cityIds })}
                    />
                </div>
                <div className={styles.mode}>
                    <SelectField
                        id="queue-filled"
                        label="Заполнение"
                        value={location.filled ? 'filled' : 'empty'}
                        options={[
                            { value: 'empty', label: 'Незаполненные' },
                            { value: 'filled', label: 'Заполненные' },
                        ]}
                        onChange={(value) =>
                            change({ filled: value === 'filled' })
                        }
                    />
                </div>
                <Button variant="dangerSoft" onClick={props.onPurge}>
                    Очистить выгрузку
                </Button>
            </div>
            {(state === 'loading' || summary) && (
                <div className={`crm-element crm-layout ${styles.summary}`}>
                    {(state === 'loading' ||
                        summary?.pending !== undefined) && (
                        <Metric
                            label={
                                location.cityIds?.length
                                    ? 'Ожидают проверки (все города)'
                                    : 'Ожидают проверки'
                            }
                            value={
                                summary?.pending !== undefined ? (
                                    String(summary.pending)
                                ) : (
                                    <SkeletonBar width={92} height={52} />
                                )
                            }
                            note={
                                location.source === 'all'
                                    ? 'Резюме из двух источников'
                                    : 'Резюме из ' +
                                      sourceLabel(location.source)
                            }
                        />
                    )}
                    {(state === 'loading' ||
                        summary?.approvedToday !== undefined) && (
                        <Metric
                            label={
                                location.cityIds?.length
                                    ? 'Одобрено сегодня (все города)'
                                    : 'Одобрено сегодня'
                            }
                            value={
                                summary?.approvedToday !== undefined ? (
                                    String(summary.approvedToday)
                                ) : (
                                    <SkeletonBar width={92} height={52} />
                                )
                            }
                            note="Ручные одобрения и повторные записи"
                        />
                    )}
                    {summary?.skipped !== undefined && (
                        <Metric
                            label="Пропущено"
                            value={String(summary.skipped)}
                            note="Можно вернуться к обработке"
                        />
                    )}
                </div>
            )}
            {location.status === 'pending' && state === 'ready' && rows[0] && (
                <Button
                    variant="primary"
                    icon={
                        <ArrowRightIcon
                            className="crm-element crm-icon"
                            size={20}
                        />
                    }
                    iconPosition="end"
                    onClick={() => props.onOpen(rows[0].candidate.id)}
                >
                    Обрабатывать каруселью
                </Button>
            )}
            {<QueueContent {...props} {...model} footer={footer} />}
        </section>
    );
}
