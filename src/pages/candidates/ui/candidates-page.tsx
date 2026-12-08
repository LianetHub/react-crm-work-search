import { CandidateRows } from '@/widgets/candidate-rows';
import { candidateRowsStyles as styles } from '@/widgets/candidate-rows/styles';
import { useState, type ReactNode } from 'react';
import {
  ArrowClockwise,
  ArrowLeft,
  ArrowRight,
  Funnel,
  List,
  MagnifyingGlass,
  MapPin,
  SquaresFour,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Chip } from '@/shared/ui/chip';
import { DataTable } from '@/shared/ui/data-table';
import { Pagination } from '@/shared/ui/pagination';
import { ResultState } from '@/shared/ui/result-state';
import { SelectField } from '@/shared/ui/select-field';
import { Segmented } from '@/shared/ui/segmented';
import { LoadingProgress, Skeleton, SkeletonBar } from '@/shared/ui/skeleton';
import { TextField } from '@/shared/ui/text-field';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import {
  RESUME_STATUS_LABELS,
  resumeStatusEntries,
} from '@/entities/candidate';
import type {
  Candidate,
  CityOption,
  Page,
  Status,
} from '@/shared/api/contracts';
import type { CandidateLocation } from '@/app/candidate-location';
import {
  CandidateFilters,
  useCandidateList,
  useCandidateCard,
  CandidateNotices,
} from '@/features/candidates';
import { CandidatePreviewPanel } from '@/widgets/candidate-preview';
import { CandidateClearDialog, CandidateToast } from '@/widgets/candidate-card';

export type ListState =
  | 'ready'
  | 'loading'
  | 'empty'
  | 'noresults'
  | 'seen'
  | 'error'
  | 'offline'
  | 'unavailable';

function PageSkeleton({ rows }: { rows: number }) {
  return (
    <div
      className={`crm-element crm-layout ${styles.pageSkeleton}`}
      aria-label="Загрузка страницы кандидатов"
      data-page-skeleton
    >
      <LoadingProgress />
      {Array.from({ length: rows }, (_, index) => (
        <div
          className={`crm-element crm-layout ${styles.loadingRow}`}
          key={index}
        >
          <span className={`crm-element crm-content ${styles.loadingAvatar}`} />
          <SkeletonBar width="80%" />
          <SkeletonBar width="70%" />
          <SkeletonBar width="65%" />
          <SkeletonBar width="75%" />
        </div>
      ))}
    </div>
  );
}
const SOURCE_OPTIONS = [
  { value: 'all', label: 'Все источники' },
  { value: 'work', label: 'Work.ua' },
  { value: 'robotaua', label: 'Robota.ua' },
];
const cityOptions = (cities: CityOption[]) => [
  { value: '', label: 'Все города' },
  ...cities.map((city) => ({ value: city.code, label: city.label })),
];
const messages = {
  empty: [
    'Кандидатов пока нет',
    'В доступных источниках ещё нет резюме. Когда появятся новые кандидаты, мы сообщим об этом.',
    'Обновить список',
  ],
  noresults: [
    'Никого не нашли',
    'Попробуйте изменить имя, должность или выбранные фильтры.',
    'Сбросить фильтры',
  ],
  seen: [
    'Все новые кандидаты просмотрены',
    'В этой выборке больше нет новых резюме. Вы можете продолжить работу с просмотренными кандидатами.',
    'К просмотренным',
  ],
  error: [
    'Не удалось загрузить кандидатов',
    'Попробуйте ещё раз. Выбранные источник и фильтры сохранены.',
    'Повторить загрузку',
  ],
  offline: [
    'Нет соединения',
    'Проверьте подключение к интернету и повторите загрузку. Источник и фильтры сохранены.',
    'Повторить загрузку',
  ],
  unavailable: [
    'Загрузка пока недоступна',
    'Сервис ещё не поддерживает выбранные условия. Источник и фильтры сохранены.',
    'Повторить загрузку',
  ],
};
export interface CandidateListViewProps {
  state: CandidateLocation;
  page?: Page<Candidate>;
  status: ListState;
  cities: CityOption[];
  counts?: Record<Status, number>;
  search: string;
  searchAvailable?: boolean;
  onSearch: (value: string) => void;
  onUpdate: (patch: Partial<CandidateLocation>) => void;
  onFilter: (patch: Partial<CandidateLocation>) => void;
  onOpen: (id: number, full?: boolean) => void;
  onRetry: () => void;
  changingPage?: boolean;
  pageSkeleton?: boolean;
  preview?: ReactNode;
  notices?: ReactNode;
  summaries?: Record<number, string>;
}
export function CandidateListView({
  state,
  page,
  status,
  cities,
  counts,
  search,
  searchAvailable = true,
  onSearch,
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
  const entries = resumeStatusEntries().filter(
    ({ code }) => (counts?.[code] ?? 0) > 0,
  );
  const total = ['loading', 'error', 'offline', 'unavailable'].includes(status)
    ? undefined
    : (page?.count ?? 0);
  const source = SOURCE_OPTIONS.find(
    (item) => item.value === state.source,
  )!.label;
  const statusLabel = state.statuses.length
    ? state.statuses.map((item) => RESUME_STATUS_LABELS[item]).join(', ')
    : 'Все статусы';
  const reset = () =>
    onFilter({ source: 'all', city: undefined, q: '', statuses: [] });
  const action =
    status === 'noresults'
      ? reset
      : status === 'seen'
        ? () => onFilter({ statuses: ['viewed'] })
        : onRetry;
  return (
    <section
      className={`crm-element crm-section ${styles.page}`}
      aria-label="Список кандидатов"
    >
      <header className={`crm-element crm-header ${styles.header}`}>
        <div className={`crm-element crm-layout ${styles.heading}`}>
          <h1 className="crm-element crm-title">
            Кандидаты{' '}
            {total != null && (
              <span
                className={`crm-element crm-content ${(total === 0 ? styles.zero : undefined) ?? ''}`}
              >
                {total}
              </span>
            )}
          </h1>
          {!narrow && (
            <div className={`crm-element crm-layout ${styles.notices}`}>
              {notices}
            </div>
          )}
        </div>
        {!narrow && (
          <>
            <p className={`crm-element crm-text ${styles.subtitle}`}>
              Кандидаты в выбранной выборке
            </p>
            <div className={`crm-element crm-layout ${styles.controls}`}>
              <div className={`crm-element crm-layout ${styles.primary}`}>
                <div className={`crm-element crm-layout ${styles.sources}`}>
                  <Segmented
                    label="Источники"
                    value={state.source}
                    options={SOURCE_OPTIONS.map((option) => ({
                      ...option,
                      label:
                        option.value === 'all' ? 'Все резюме' : option.label,
                    }))}
                    onChange={(source) =>
                      onFilter({
                        source: source as CandidateLocation['source'],
                      })
                    }
                  />
                </div>
                <div className={`crm-element crm-layout ${styles.view}`}>
                  <Segmented
                    label="Вид кандидатов"
                    value={state.view}
                    options={[
                      {
                        value: 'list',
                        label: 'Список',
                        icon: (
                          <List className="crm-element crm-icon" size={16} />
                        ),
                      },
                      {
                        value: 'carousel',
                        label: 'Карусель',
                        icon: (
                          <SquaresFour
                            className="crm-element crm-icon"
                            size={16}
                          />
                        ),
                      },
                    ]}
                    onChange={(view) =>
                      onUpdate({ view: view as CandidateLocation['view'] })
                    }
                  />
                </div>
              </div>
              <div className={`crm-element crm-layout ${styles.search}`}>
                <MagnifyingGlass
                  className="crm-element crm-icon"
                  size={16}
                  aria-hidden="true"
                />
                <TextField
                  id="candidate-search"
                  clearable={searchAvailable}
                  disabled={!searchAvailable}
                  label={
                    searchAvailable
                      ? 'Поиск кандидатов'
                      : 'Поиск пока недоступен'
                  }
                  placeholder={
                    searchAvailable
                      ? 'Имя или должность'
                      : 'Сервер не поддерживает текстовый поиск'
                  }
                  value={searchAvailable ? search : ''}
                  onChange={onSearch}
                />
              </div>
              <div className={`crm-element crm-layout ${styles.city}`}>
                <MapPin
                  className="crm-element crm-icon"
                  size={20}
                  aria-hidden="true"
                />
                <SelectField
                  id="candidate-city"
                  label="Город"
                  hideLabel
                  menuWidth={260}
                  menuAlign="end"
                  value={state.city ?? ''}
                  options={cityOptions(cities)}
                  onChange={(city) => onFilter({ city: city || undefined })}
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
                <div className="crm-element crm-layout" key={index}>
                  {group.map(({ code, label }) => (
                    <Chip
                      key={code}
                      appearance="status"
                      label={label}
                      count={counts?.[code]}
                      isSelected={state.statuses.includes(code)}
                      onClick={() =>
                        onFilter({
                          statuses:
                            state.statuses.length === 1 &&
                            state.statuses[0] === code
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
              <p className="crm-element crm-text">
                {source}
                {state.city
                  ? ` · ${cities.find((city) => city.code === state.city)?.label ?? state.city}`
                  : ''}
              </p>
              <strong className="crm-element crm-emphasis">
                {statusLabel}
              </strong>
            </div>
            <Button
              variant="secondary"
              icon={<Funnel className="crm-element crm-icon" size={20} />}
              onClick={() => setFilters(true)}
            >
              Фильтры
            </Button>
          </div>
        )}
      </header>
      {status === 'loading' ? (
        narrow ? (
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
                <i className="crm-element crm-indicator" />
                <i className="crm-element crm-indicator" />
                <i className="crm-element crm-indicator" />
                <i className="crm-element crm-indicator" />
              </div>
            ))}
          </div>
        ) : (
          <div
            className={`crm-element crm-layout ${styles.results} ${styles.resultsLoading}`}
            aria-busy="true"
            aria-label="Загрузка списка кандидатов"
          >
            <div className={`crm-element crm-layout ${styles.listLoading}`}>
              <Skeleton variant="list" />
            </div>
            <div className={`crm-element crm-layout ${styles.previewPane}`}>
              <Skeleton variant="preview" label="Загрузка превью" />
            </div>
          </div>
        )
      ) : status !== 'ready' ? (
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
                <ArrowClockwise
                  className="crm-element crm-icon"
                  data-refresh-icon
                  size={20}
                />
              ) : undefined
            }
          />
        </div>
      ) : (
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
                  {pageSkeleton && <PageSkeleton rows={page.items.length} />}
                </div>
                {page.totalPages > 1 && (
                  <div
                    className={`crm-element crm-layout ${styles.mobilePager}`}
                  >
                    <span className="crm-element crm-content">
                      {(state.page - 1) * state.pageSize + 1}–
                      {Math.min(state.page * state.pageSize, page.count)} из{' '}
                      {page.count}
                    </span>
                    <div className="crm-element crm-layout">
                      {state.page > 1 && (
                        <Button
                          variant="secondary"
                          aria-label="Предыдущие кандидаты"
                          icon={
                            <ArrowLeft
                              className="crm-element crm-icon"
                              size={20}
                            />
                          }
                          onClick={() => onUpdate({ page: state.page - 1 })}
                        >
                          {''}
                        </Button>
                      )}
                      <Button
                        variant="secondary"
                        icon={
                          <ArrowRight
                            className="crm-element crm-icon"
                            size={20}
                          />
                        }
                        iconPosition="end"
                        disabled={changingPage || state.page >= page.totalPages}
                        onClick={() => onUpdate({ page: state.page + 1 })}
                      >
                        Следующие
                      </Button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className={`crm-element crm-layout ${styles.results}`}>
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
                        <span className="crm-element crm-content">Город</span>
                        <span className="crm-element crm-content">
                          Источник
                        </span>
                      </div>
                    }
                    rows={
                      <div
                        className={`crm-element crm-layout ${styles.rows} ${styles.pageRows}`}
                        aria-busy={changingPage || undefined}
                      >
                        <div
                          className={`crm-element crm-layout ${pageSkeleton ? styles.hiddenRows : ''}`}
                          inert={changingPage || undefined}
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
                          <PageSkeleton rows={page.items.length} />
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
                        onPageChange={(page) => onUpdate({ page })}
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
      )}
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
export function CandidatesPage() {
  const model = useCandidateList();
  const narrow = useNarrowViewport();
  const previewId =
    model.state.selected ?? (narrow ? undefined : model.page?.items[0]?.id);
  const card = useCandidateCard(previewId);
  const [initialPreviewSettled, setInitialPreviewSettled] = useState(false);

  if (!initialPreviewSettled && previewId !== undefined && !card.loading) {
    setInitialPreviewSettled(true);
  }

  // Reveal the initial pair together. Later row selections only reload the preview.
  const waitingForPreview =
    !narrow &&
    !initialPreviewSettled &&
    Boolean(model.page?.items.length) &&
    previewId !== undefined &&
    card.loading;
  const status: ListState =
    model.pending || waitingForPreview
      ? 'loading'
      : model.result?.kind === 'unavailable'
        ? 'unavailable'
        : model.failed || model.result?.kind === 'error'
          ? model.result?.kind === 'error' && model.result.code === 'network'
            ? 'offline'
            : 'error'
          : model.page?.count
            ? 'ready'
            : model.baseCount === 0
              ? 'empty'
              : model.state.statuses.length === 1 &&
                  model.state.statuses[0] === 'new' &&
                  !model.state.q &&
                  !model.state.city
                ? 'seen'
                : 'noresults';
  return (
    <>
      <CandidateListView
        state={model.state}
        page={model.page}
        status={status}
        changingPage={model.changingPage}
        pageSkeleton={model.pageSkeleton}
        cities={model.cities}
        counts={model.counts}
        search={model.searchValue}
        searchAvailable={model.searchAvailable}
        onSearch={model.onSearch}
        onUpdate={model.update}
        onFilter={model.filter}
        onOpen={model.open}
        onRetry={model.retry}
        notices={
          <CandidateNotices cities={model.cities} onFilter={model.filter} />
        }
        preview={
          !narrow && previewId !== undefined ? (
            <CandidatePreviewPanel
              model={card}
              cities={model.cities}
              onFull={() => model.open(previewId, true)}
            />
          ) : undefined
        }
      />
      <CandidateClearDialog model={card} />
      <CandidateToast model={card} />
    </>
  );
}
