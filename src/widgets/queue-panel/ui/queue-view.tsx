import { Text } from '@/shared/ui/typography';
import { PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Chip } from '@/shared/ui/chip';
import { Metric } from '@/shared/ui/metric';
import { SkeletonBar } from '@/shared/ui/skeleton';
import { Pagination } from '@/shared/ui/pagination';
import { PageHeader } from '@/shared/ui/page-header';
import { QUEUE_PAGE_SIZES, sourceLabel } from '@/features/queue';
import styles from './queue.module.scss';
import type { QueueViewProps } from '../model/view-props';
import { useQueueView } from '../model/use-queue-view';
import { QueueContent } from './queue-content';

export function QueueView(props: QueueViewProps) {
    const { state, location, rows, count, pageCount, summary, onAdd, onClear } =
        props;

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
            {!skipped && (
                <Button
                    className={styles.clear}
                    variant="dangerSoft"
                    icon={
                        <TrashIcon className="crm-element crm-icon" size={20} />
                    }
                    onClick={onClear}
                >
                    Очистить выгрузку
                </Button>
            )}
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
            {(state === 'loading' || summary) && (
                <div className={`crm-element crm-layout ${styles.summary}`}>
                    {(state === 'loading' ||
                        summary?.pending !== undefined) && (
                        <Metric
                            label="Ожидают проверки"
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
                            label="Одобрено сегодня"
                            value={
                                summary?.approvedToday !== undefined ? (
                                    String(summary.approvedToday)
                                ) : (
                                    <SkeletonBar width={92} height={52} />
                                )
                            }
                            note="Ручные одобрения и повторные поднятия"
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
            <div className={`crm-element crm-layout ${styles.filters}`}>
                <div
                    className="crm-element crm-layout"
                    role="group"
                    aria-label="Источник"
                >
                    <Text as="p" className="crm-element crm-text">
                        Источник
                    </Text>
                    <div className={`crm-element crm-layout ${styles.buttons}`}>
                        {(['all', 'work', 'robotaua'] as const).map(
                            (source) => (
                                <Button
                                    key={source}
                                    variant={
                                        location.source === source
                                            ? 'primary'
                                            : 'secondary'
                                    }
                                    aria-pressed={location.source === source}
                                    onClick={() => change({ source })}
                                >
                                    {sourceLabel(source)}
                                </Button>
                            ),
                        )}
                    </div>
                </div>
                <div
                    className="crm-element crm-layout"
                    role="group"
                    aria-label="Статус"
                >
                    <Text as="p" className="crm-element crm-text">
                        Статус
                    </Text>
                    <div className={`crm-element crm-layout ${styles.buttons}`}>
                        <Chip
                            appearance="filter"
                            label="Ожидают"
                            count={summary?.pending}
                            isSelected={!skipped}
                            onClick={() => change({ status: 'pending' })}
                        />
                        <Chip
                            appearance="filter"
                            label="Пропущены"
                            count={summary?.skipped}
                            isSelected={skipped}
                            onClick={() => change({ status: 'skipped' })}
                        />
                    </div>
                </div>
            </div>
            {<QueueContent {...props} {...model} footer={footer} />}
        </section>
    );
}
