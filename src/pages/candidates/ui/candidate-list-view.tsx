import { candidateListModel } from '../model/candidate-list-model';
import { Text, Title } from '@/shared/ui/typography';
import { CandidateRows } from '@/widgets/candidate-rows';
import { candidateRowsStyles as styles } from '@/widgets/candidate-rows/styles';
import { useState } from 'react';
import {
    ArrowClockwiseIcon,
    ArrowLeftIcon,
    ArrowRightIcon,
    FunnelIcon,
    ListIcon,
    SquaresFourIcon,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Chip } from '@/shared/ui/chip';
import { DataTable } from '@/shared/ui/data-table';
import { Pagination } from '@/shared/ui/pagination';
import { ResultState } from '@/shared/ui/result-state';
import { Segmented } from '@/shared/ui/segmented';
import { Skeleton } from '@/shared/ui/skeleton';
import { useNarrowViewport } from '@/shared/lib/hooks';
import type { CandidateLocation } from '@/app/candidate-location';
import { CandidateFilters, CandidateCityFilter } from '@/features/candidates';
import { SOURCE_OPTIONS, messages } from '../model/candidate-list-messages';
import type { CandidateListViewProps } from '../model/candidate-list-types';
import { PageSkeleton } from './candidate-page-skeleton';

export function CandidateListView({
    state,
    page,
    status,
    cities,
    counts,
    onUpdate,
    onFilter,
    onOpen,
    onRetry,
    preview,
    notices,
    summaries,
    changingPage = false,
    pageSkeleton = false,
}: CandidateListViewProps) {
    const narrow = useNarrowViewport();
    const [filters, setFilters] = useState(false);
    const { entries, total, source, statusLabel, action } = candidateListModel({
        state,
        page,
        status,
        onFilter,
        onRetry,
    });

    function renderCandidatesContent() {
        if (status === 'loading') {
            if (narrow) {
                return (
                    <div
                        className={`crm-element crm-layout ${styles.mobileLoading}`}
                        aria-busy="true"
                        aria-label="Загрузка"
                    >
                        {[0, 1, 2, 3, 4].map((key) => (
                            <div
                                className="crm-element crm-layout"
                                key={key}
                                aria-hidden="true"
                            >
                                <Text
                                    as="i"
                                    className="crm-element crm-indicator"
                                />
                                <Text
                                    as="i"
                                    className="crm-element crm-indicator"
                                />
                                <Text
                                    as="i"
                                    className="crm-element crm-indicator"
                                />
                                <Text
                                    as="i"
                                    className="crm-element crm-indicator"
                                />
                            </div>
                        ))}
                    </div>
                );
            }

            return (
                <div
                    className={`crm-element crm-layout ${styles.results} ${styles.resultsLoading}`}
                    aria-busy="true"
                    aria-label="Загрузка списка кандидатов"
                >
                    <div
                        className={`crm-element crm-layout ${styles.listLoading}`}
                    >
                        <Skeleton variant="list" />
                    </div>
                    <div
                        className={`crm-element crm-layout ${styles.previewPane}`}
                    >
                        <Skeleton variant="preview" label="Загрузка превью" />
                    </div>
                </div>
            );
        }
        if (status !== 'ready') {
            return (
                <div
                    className={`crm-element crm-layout ${styles.result} ${status === 'error' ? styles.error : ''} ${status === 'seen' ? styles.seen : ''}`}
                >
                    <ResultState
                        title={messages[status][0]!}
                        text={messages[status][1]}
                        actionLabel={messages[status][2]}
                        onAction={action}
                        actionIcon={
                            !narrow && status === 'error' ? (
                                <ArrowClockwiseIcon
                                    className="crm-element crm-icon"
                                    data-refresh-icon
                                    size={20}
                                />
                            ) : undefined
                        }
                    />
                </div>
            );
        }

        return (
            page && (
                <>
                    {narrow ? (
                        <>
                            <div
                                className={`crm-element crm-layout ${styles.pageRows}`}
                                aria-busy={changingPage || undefined}
                            >
                                <div
                                    className={`crm-element crm-layout ${styles.mobileCards} ${pageSkeleton ? styles.hiddenRows : ''}`}
                                    inert={changingPage || undefined}
                                >
                                    <CandidateRows
                                        items={page.items}
                                        cities={cities}
                                        selected={state.selected}
                                        narrow
                                        onOpen={onOpen}
                                    />
                                </div>
                                {pageSkeleton && (
                                    <PageSkeleton rows={page.items.length} />
                                )}
                            </div>
                            {page.totalPages > 1 && (
                                <div
                                    className={`crm-element crm-layout ${styles.mobilePager}`}
                                >
                                    <span className="crm-element crm-content">
                                        {(state.page - 1) * state.pageSize + 1}–
                                        {Math.min(
                                            state.page * state.pageSize,
                                            page.count,
                                        )}{' '}
                                        из {page.count}
                                    </span>
                                    <div className="crm-element crm-layout">
                                        {state.page > 1 && (
                                            <Button
                                                variant="secondary"
                                                aria-label="Предыдущие кандидаты"
                                                icon={
                                                    <ArrowLeftIcon
                                                        className="crm-element crm-icon"
                                                        size={20}
                                                    />
                                                }
                                                onClick={() =>
                                                    onUpdate({
                                                        page: state.page - 1,
                                                    })
                                                }
                                            >
                                                {''}
                                            </Button>
                                        )}
                                        <Button
                                            variant="secondary"
                                            icon={
                                                <ArrowRightIcon
                                                    className="crm-element crm-icon"
                                                    size={20}
                                                />
                                            }
                                            iconPosition="end"
                                            disabled={
                                                changingPage ||
                                                state.page >= page.totalPages
                                            }
                                            onClick={() =>
                                                onUpdate({
                                                    page: state.page + 1,
                                                })
                                            }
                                        >
                                            Следующие
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    ) : (
                        <div
                            className={`crm-element crm-layout ${styles.results}`}
                        >
                            <div
                                className={`crm-element crm-layout ${styles.table}`}
                                data-candidate-table
                            >
                                <DataTable
                                    emptyText=""
                                    header={
                                        <div
                                            className={`crm-element crm-layout ${styles.columns}`}
                                        >
                                            <span
                                                className={`crm-element crm-content ${styles.columnName}`}
                                            >
                                                Кандидат
                                            </span>
                                            <span className="crm-element crm-content">
                                                Должность
                                            </span>
                                            <span className="crm-element crm-content">
                                                Город
                                            </span>
                                            <span className="crm-element crm-content">
                                                Источник
                                            </span>
                                        </div>
                                    }
                                    rows={
                                        <div
                                            className={`crm-element crm-layout ${styles.rows} ${styles.pageRows}`}
                                            aria-busy={
                                                changingPage || undefined
                                            }
                                        >
                                            <div
                                                className={`crm-element crm-layout ${pageSkeleton ? styles.hiddenRows : ''}`}
                                                inert={
                                                    changingPage || undefined
                                                }
                                            >
                                                <CandidateRows
                                                    items={page.items}
                                                    cities={cities}
                                                    selected={state.selected}
                                                    narrow={false}
                                                    onOpen={onOpen}
                                                    summaries={summaries}
                                                />
                                            </div>
                                            {pageSkeleton && (
                                                <PageSkeleton
                                                    rows={page.items.length}
                                                />
                                            )}
                                        </div>
                                    }
                                />
                                {page.count > 5 && (
                                    <div
                                        className={`crm-element crm-layout ${styles.pagination}`}
                                    >
                                        <Pagination
                                            disabled={changingPage}
                                            page={state.page}
                                            pageSize={state.pageSize}
                                            pageCount={page.totalPages}
                                            onPageChange={(page) =>
                                                onUpdate({ page })
                                            }
                                            onPageSizeChange={(pageSize) =>
                                                onUpdate({ pageSize, page: 1 })
                                            }
                                        />
                                    </div>
                                )}
                            </div>
                            {preview != null && (
                                <div
                                    className={`crm-element crm-layout ${styles.previewPane}`}
                                >
                                    {preview}
                                </div>
                            )}
                        </div>
                    )}
                </>
            )
        );
    }

    return (
        <section
            className={`crm-element crm-section ${styles.page}`}
            aria-label="Список кандидатов"
        >
            <header className={`crm-element crm-header ${styles.header}`}>
                <div className={`crm-element crm-layout ${styles.heading}`}>
                    <Title as="h1" className="crm-element crm-title">
                        Кандидаты{' '}
                        {total != null && (
                            <span
                                className={`crm-element crm-content ${(total === 0 ? styles.zero : undefined) ?? ''}`}
                            >
                                {total}
                            </span>
                        )}
                    </Title>
                    {!narrow && (
                        <div
                            className={`crm-element crm-layout ${styles.notices}`}
                        >
                            {notices}
                        </div>
                    )}
                </div>
                {!narrow && (
                    <>
                        <Text
                            as="p"
                            className={`crm-element crm-text ${styles.subtitle}`}
                        >
                            Кандидаты в выбранной выборке
                        </Text>
                        <div
                            className={`crm-element crm-layout ${styles.controls}`}
                        >
                            <div
                                className={`crm-element crm-layout ${styles.primary}`}
                            >
                                <div
                                    className={`crm-element crm-layout ${styles.sources}`}
                                >
                                    <Segmented
                                        label="Источники"
                                        value={state.source}
                                        options={SOURCE_OPTIONS.map(
                                            (option) => ({
                                                ...option,
                                                label:
                                                    option.value === 'all'
                                                        ? 'Все резюме'
                                                        : option.label,
                                            }),
                                        )}
                                        onChange={(source) =>
                                            onFilter({
                                                source: source as CandidateLocation['source'],
                                            })
                                        }
                                    />
                                </div>
                                <div
                                    className={`crm-element crm-layout ${styles.view}`}
                                >
                                    <Segmented
                                        label="Вид кандидатов"
                                        value={state.view}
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
                                        onChange={(view) =>
                                            onUpdate({
                                                view: view as CandidateLocation['view'],
                                            })
                                        }
                                    />
                                </div>
                            </div>
                            <div
                                className={`crm-element crm-layout ${styles.city}`}
                            >
                                <CandidateCityFilter
                                    value={state.city}
                                    onChange={(city) => onFilter({ city })}
                                />
                            </div>
                        </div>
                        <div
                            className={`crm-element crm-layout ${styles.statuses}`}
                            role="group"
                            aria-label="Статусы кандидатов"
                        >
                            <Chip
                                appearance="status"
                                label="Все"
                                isSelected={!state.statuses.length}
                                onClick={() => onFilter({ statuses: [] })}
                            />
                            {[
                                entries.slice(0, 9),
                                entries.slice(9, 18),
                                entries.slice(18),
                            ].map((group, index) => (
                                <div
                                    className="crm-element crm-layout"
                                    key={index}
                                >
                                    {group.map(({ code, label }) => (
                                        <Chip
                                            key={code}
                                            appearance="status"
                                            label={label}
                                            count={counts?.[code]}
                                            isSelected={state.statuses.includes(
                                                code,
                                            )}
                                            onClick={() =>
                                                onFilter({
                                                    statuses:
                                                        state.statuses
                                                            .length === 1 &&
                                                        state.statuses[0] ===
                                                            code
                                                            ? []
                                                            : [code],
                                                })
                                            }
                                        />
                                    ))}
                                </div>
                            ))}
                        </div>
                    </>
                )}
                {narrow && (
                    <div className={`crm-element crm-layout ${styles.context}`}>
                        <div className="crm-element crm-layout">
                            <Text as="p" className="crm-element crm-text">
                                {source}
                                {state.city
                                    ? ` · ${cities.find((city) => city.code === state.city)?.label ?? state.city}`
                                    : ''}
                            </Text>
                            <Text
                                as="strong"
                                className="crm-element crm-emphasis"
                            >
                                {statusLabel}
                            </Text>
                        </div>
                        <Button
                            variant="secondary"
                            icon={
                                <FunnelIcon
                                    className="crm-element crm-icon"
                                    size={20}
                                />
                            }
                            onClick={() => setFilters(true)}
                        >
                            Фильтры
                        </Button>
                    </div>
                )}
            </header>
            {renderCandidatesContent()}
            {filters && (
                <CandidateFilters
                    state={state}
                    cities={cities}
                    onClose={() => setFilters(false)}
                    onApply={(value) => {
                        onFilter(value);
                        setFilters(false);
                    }}
                />
            )}
        </section>
    );
}
