import { carouselHeaderLabel } from '../model/carousel-header-label';
import { Text, Title } from '@/shared/ui/typography';
import { FunnelIcon, ListIcon, SquaresFourIcon } from '@phosphor-icons/react';
import { Segmented } from '@/shared/ui/segmented';
import { candidateRowsStyles as candidateStyles } from '@/widgets/candidate-rows/styles';
import { Button } from '@/shared/ui/button';
import { useNarrowViewport } from '@/shared/lib/hooks';
import styles from './carousel.module.scss';
import type { CarouselState } from '../model/types';

export function CarouselHeader({
    source,
    status,
    count,
    state,
    onList,
    onFilter,
}: {
    source: string;
    status: string;
    count?: number;
    state: CarouselState;
    onList: () => void;
    onFilter: () => void;
}) {
    const narrow = useNarrowViewport();
    const selectionLabel = carouselHeaderLabel(count, state);

    return (
        <>
            <header
                className={`crm-element crm-header ${styles.heading}`}
                data-carousel
            >
                <Title as="h1" className="crm-element crm-title">
                    Карусель кандидатов
                </Title>
                <Text as="p" className="crm-element crm-text">
                    {source} / {status}, Последовательная обработка резюме
                </Text>
            </header>
            <div className={`crm-element crm-layout ${styles.controls}`}>
                <div
                    className={`crm-element crm-layout ${candidateStyles.view}`}
                >
                    <Segmented
                        label="Вид кандидатов"
                        value="carousel"
                        options={[
                            {
                                value: 'list',
                                label: 'Список',
                                icon: (
                                    <ListIcon
                                        className="crm-element crm-icon"
                                        size={16}
                                    />
                                ),
                            },
                            {
                                value: 'carousel',
                                label: 'Карусель',
                                icon: (
                                    <SquaresFourIcon
                                        className="crm-element crm-icon"
                                        size={16}
                                    />
                                ),
                            },
                        ]}
                        onChange={(view) => {
                            if (view === 'list') {
                                onList();
                            }
                        }}
                    />
                </div>
                <div
                    className={`crm-element crm-layout ${styles.filterContext}`}
                >
                    {narrow && (
                        <Text as="p" className="crm-element crm-text">
                            {source} · {status}
                        </Text>
                    )}
                    <Button
                        className={styles.filter}
                        variant="secondary"
                        onClick={onFilter}
                        aria-label="Фильтры"
                        icon={
                            narrow ? (
                                <FunnelIcon
                                    className="crm-element crm-icon"
                                    size={20}
                                />
                            ) : undefined
                        }
                    >
                        {narrow ? 'Фильтры' : status}
                        {!narrow &&
                            state !== 'error' &&
                            (state === 'loading' || count != null) && (
                                <span
                                    className={`crm-element crm-content ${styles.badge}`}
                                >
                                    {state === 'loading' ? (
                                        <Text
                                            as="i"
                                            className="crm-element crm-indicator"
                                        />
                                    ) : (
                                        count
                                    )}
                                </span>
                            )}
                    </Button>
                </div>
                {selectionLabel && (
                    <Text as="p" className="crm-element crm-text">
                        {selectionLabel}
                    </Text>
                )}
            </div>
        </>
    );
}
