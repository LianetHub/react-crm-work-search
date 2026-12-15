import { Text } from '@/shared/ui/typography';
import {
    PlusIcon,
    ArrowRightIcon,
    BuildingsIcon,
    CaretRightIcon,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { SkeletonBar } from '@/shared/ui/skeleton';
import { Pagination } from '@/shared/ui/pagination';
import { PageHeader } from '@/shared/ui/page-header';
import { QUEUE_PAGE_SIZES, sourceLabel } from '@/features/queue';
import styles from './queue.module.scss';
import type { QueueViewProps } from '../model/view-props';
import { useQueueView } from '../model/use-queue-view';
import { QueueContent } from './queue-content';

export function QueueView(props: QueueViewProps) {
    const { state, location, rows, count, pageCount, city, onAdd } = props;

    const model = useQueueView(props);
    const { change } = model;

    const footer = (
        <div className={`crm-element crm-layout ${styles.footer}`}>
            <Text as="p" className="crm-element crm-text">
                {(location.page - 1) * location.pageSize + 1}–
                {(location.page - 1) * location.pageSize + rows.length} из{' '}
                {count} резюме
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
                subtitle="Выберите источник и город. Рядом с городом указано, сколько резюме ждут проверки."
                className={styles.heading}
            />
            <div className={styles.controls}>
                <div
                    className={styles.folders}
                    role="group"
                    aria-label="Источник резюме"
                >
                    {(['work', 'robotaua'] as const).map((source) => (
                        <Button
                            key={source}
                            variant={
                                location.source === source
                                    ? 'primary'
                                    : 'secondary'
                            }
                            aria-pressed={location.source === source}
                            onClick={() =>
                                change({ source, cityIds: undefined })
                            }
                        >
                            {sourceLabel(source)}
                        </Button>
                    ))}
                </div>
                <Button variant="dangerSoft" onClick={props.onPurge}>
                    Очистить выгрузку
                </Button>
            </div>
            {city && (
                <div className={styles.buttons}>
                    <Button
                        variant="secondary"
                        onClick={() => change({ cityIds: undefined })}
                    >
                        К городам
                    </Button>
                    <Text as="p" className="crm-element crm-text">
                        {city.name}, ожидают проверки{' '}
                        {state === 'ready' || state === 'empty'
                            ? count
                            : city.count}
                    </Text>
                </div>
            )}
            {!city && state === 'loading' && <SkeletonBar height={64} />}
            {!city && state === 'ready' && (
                <div className={styles.cityGrid}>
                    {props.cities.map((item) => (
                        <button
                            type="button"
                            className={styles.cityCard}
                            key={item.id}
                            onClick={() => props.onCity(item.id)}
                            disabled={item.count === 0}
                        >
                            <BuildingsIcon
                                className={styles.cityIcon}
                                size={24}
                            />
                            <span className={styles.cityName}>{item.name}</span>
                            <span
                                className={styles.cityCount}
                                aria-label={'Ожидают проверки: ' + item.count}
                            >
                                {item.count}
                            </span>
                            <CaretRightIcon
                                className={styles.cityArrow}
                                size={16}
                            />
                        </button>
                    ))}
                </div>
            )}
            {city && state === 'ready' && rows[0] && (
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
            {(city || (state !== 'ready' && state !== 'loading')) && (
                <QueueContent {...props} {...model} footer={footer} />
            )}
        </section>
    );
}
