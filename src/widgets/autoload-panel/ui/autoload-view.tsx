import { ToastNotice } from '@/shared/ui/toasts';
import { SkeletonBar } from '@/shared/ui/skeleton';
import type { ReactNode } from 'react';
import { ArrowClockwise, FloppyDisk, Plus, Trash } from '@phosphor-icons/react';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { Switch } from '@/shared/ui/switch';
import { Dialog } from '@/shared/ui/dialog';
import { ResultState } from '@/shared/ui/result-state';
import type { City, CityInput, Source } from '@/shared/api/contracts';
import styles from './autoload.module.scss';
import {
  cityDraft,
  sanitizeAgeInput,
  type CityDraft,
  type SourceDraft,
} from '@/features/autoload';
import { AUTOLOAD_NOTICES, getAutoloadResultMessage } from '../model';
import type { AutoloadState } from '../model';
import { CityCreateDialog } from './city-create-dialog';

export type { AutoloadState };

export interface AutoloadViewProps {
  embedded?: boolean;
  state: AutoloadState;
  cities: City[];
  hasCities?: boolean;
  drafts: Record<number, CityDraft>;
  query: string;
  addOpen?: boolean;
  message?: string;
  errors?: Record<string, string>;
  removeCity?: City;
  onQuery: (q: string) => void;
  onOpenAdd: () => void;
  onCloseAdd: () => void;
  onSubmitAdd: (input: CityInput) => void;
  onChange: (id: number, source: Source, patch: Partial<SourceDraft>) => void;
  onSave: () => void;
  onReset: () => void;
  onRemove: (c: City) => void;
  onConfirmRemove: () => void;
  onCancelRemove: () => void;
  onRetry: () => void;
}

export function AutoloadView(p: AutoloadViewProps) {
  const narrow = useNarrowViewport();
  const busy = ['loading', 'saving', 'adding', 'deleting'].includes(p.state);
  const result = ['error', 'offline', 'unavailable'].includes(p.state);
  const notice = p.message ?? AUTOLOAD_NOTICES[p.state];
  const hasCities = p.hasCities ?? p.cities.length > 0;

  const search = (
    <div className={`crm-element crm-layout ${styles.searchRow}`}>
      <TextField
        id="city-search"
        label="Город"
        value={p.query}
        onChange={p.onQuery}
        placeholder="Фильтр по названию"
        disabled={busy}
        autoComplete="off"
        clearable={Boolean(p.query)}
      />
      <Button
        variant="secondary"
        icon={<Plus className="crm-element crm-icon" size={20} />}
        disabled={busy}
        onClick={p.onOpenAdd}
      >
        Добавить город
      </Button>
    </div>
  );

  return (
    <section
      className={`crm-element crm-section ${styles.page}`}
      data-autoload
      data-state={p.state}
    >
      <div className={`crm-element crm-header ${styles.heading}`}>
        {p.embedded ? (
          <h2 className="crm-element crm-subheading">Автовыгрузка</h2>
        ) : (
          <h1 className="crm-element crm-title">Автовыгрузка</h1>
        )}
        <p className={`crm-element crm-text ${styles.desktopIntro}`}>
          Возрастные ограничения и города для автоматического пополнения базы
        </p>
        <p className={`crm-element crm-text ${styles.mobileIntro}`}>
          Возраст и города для новых поступлений
        </p>
      </div>
      {p.state === 'loading' ? (
        <AutoloadLoading narrow={narrow} search={search} />
      ) : result ? (
        <div className={`crm-element crm-layout ${styles.result}`}>
          <ResultState
            {...getAutoloadResultMessage(p.state, p.message)}
            onAction={p.onRetry}
          />
        </div>
      ) : (
        <>
          {narrow && (
            <div className={`crm-element crm-layout ${styles.mobileAdd}`}>
              <h2 className="crm-element crm-section-title">
                Города и источники
              </h2>
              {search}
              <p className="crm-element crm-text">
                Возраст и включение — отдельно для каждой площадки.
              </p>
            </div>
          )}
          {notice &&
            !p.removeCity &&
            !p.addOpen &&
            (['invalid', 'search-empty'].includes(p.state) ? (
              <p
                className={`crm-element crm-text ${styles.notice}`}
                role={p.state === 'search-empty' ? 'status' : 'alert'}
              >
                {notice}
              </p>
            ) : (
              <ToastNotice
                title={notice}
                tone={
                  p.state === 'success'
                    ? 'success'
                    : ['saving', 'adding'].includes(p.state)
                      ? 'warning'
                      : 'danger'
                }
              />
            ))}
          <div className={`crm-element crm-layout ${styles.matrix}`}>
            {!narrow && (
              <>
                <h2 className="crm-element crm-section-title">
                  Города и источники
                </h2>
                <div
                  className={`crm-element crm-layout ${styles.desktopSearch}`}
                >
                  {search}
                </div>
              </>
            )}
            {p.cities.length > 0 && (
              <table
                className={`crm-element crm-table ${styles.table}`}
                aria-label="Города и источники"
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
                <tbody className={`crm-element crm-table-body ${styles.tbody}`}>
                  {p.cities.map((city) => {
                    const draft = p.drafts[city.id] ?? cityDraft(city);

                    return (
                      <tr
                        className={`crm-element crm-table-row ${styles.city}`}
                        key={city.id}
                      >
                        <th
                          scope="row"
                          className={`crm-element ${styles.cityName}`}
                        >
                          {city.name}
                        </th>
                        {(['work', 'robotaua'] as const).map((source) => (
                          <td
                            className={`crm-element ${styles.sourceCell}`}
                            key={source}
                          >
                            <div
                              className={`crm-element crm-layout ${styles.source}`}
                            >
                              <h3 className="crm-element crm-subheading">
                                {source === 'work' ? 'Work.ua' : 'Robota.ua'}
                              </h3>
                              <div
                                className={`crm-element crm-layout ${styles.ages}`}
                              >
                                {(['ageFrom', 'ageTo'] as const).map((key) => (
                                  <TextField
                                    key={key}
                                    id={
                                      'city-' +
                                      city.id +
                                      '-' +
                                      source +
                                      '-' +
                                      key
                                    }
                                    label={key === 'ageFrom' ? 'От' : 'До'}
                                    aria-label={
                                      city.name +
                                      ' ' +
                                      (source === 'work'
                                        ? 'Work.ua'
                                        : 'Robota.ua') +
                                      ' ' +
                                      (key === 'ageFrom'
                                        ? 'От, лет'
                                        : 'До, лет')
                                    }
                                    value={draft[source][key]}
                                    onChange={(value) =>
                                      p.onChange(city.id, source, {
                                        [key]: sanitizeAgeInput(value),
                                      })
                                    }
                                    type="text"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    disabled={busy}
                                    invalid={Boolean(
                                      p.errors?.[
                                        city.id + '.' + source + '.' + key
                                      ],
                                    )}
                                  />
                                ))}
                              </div>
                              <div
                                className={`crm-element crm-layout ${styles.toggle}`}
                              >
                                <Switch
                                  label={
                                    city.name +
                                    ' ' +
                                    (source === 'work'
                                      ? 'Work.ua'
                                      : 'Robota.ua')
                                  }
                                  checked={draft[source].enabled}
                                  onChange={(enabled) =>
                                    p.onChange(city.id, source, { enabled })
                                  }
                                  disabled={busy}
                                />
                                <span
                                  className={`crm-element crm-content ${(draft[source].enabled ? styles.enabled : '') ?? ''}`}
                                >
                                  {draft[source].enabled
                                    ? 'Включён'
                                    : 'Выключен'}
                                </span>
                              </div>
                            </div>
                          </td>
                        ))}
                        <td className={`crm-element ${styles.actionsCell}`}>
                          <Button
                            className={styles.remove}
                            variant="dangerSoft"
                            aria-label="Удалить город"
                            icon={
                              <Trash
                                className="crm-element crm-icon"
                                size={20}
                              />
                            }
                            disabled={busy}
                            onClick={() => p.onRemove(city)}
                          >
                            Удалить город
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {p.cities.length > 0 && (
              <p className={`crm-element crm-text ${styles.helper}`}>
                Возраст и включение задаются отдельно для каждого источника в
                каждом городе.
              </p>
            )}
          </div>
          {!hasCities ? (
            <div className={`crm-element crm-layout ${styles.empty}`}>
              <ResultState
                title="Города ещё не добавлены"
                text="Добавьте город и укажите возраст с включением источников."
                actionLabel="Добавить город"
                onAction={p.onOpenAdd}
              />
            </div>
          ) : (
            <div className={`crm-element crm-layout ${styles.actions}`}>
              <Button
                variant="primary"
                icon={<FloppyDisk className="crm-element crm-icon" size={20} />}
                disabled={busy}
                onClick={p.onSave}
              >
                {p.state === 'saving'
                  ? 'Сохраняем…'
                  : p.state === 'partial'
                    ? 'Повторить несохранённое'
                    : 'Сохранить настройки'}
              </Button>
              <Button
                variant="secondary"
                icon={
                  <ArrowClockwise
                    className="crm-element crm-icon"
                    data-refresh-icon
                    size={20}
                  />
                }
                disabled={busy}
                onClick={p.onReset}
              >
                Сбросить изменения
              </Button>
            </div>
          )}
        </>
      )}
      {p.addOpen && (
        <CityCreateDialog
          busy={p.state === 'adding'}
          error={
            ['adderror', 'duplicate'].includes(p.state)
              ? (p.message ?? AUTOLOAD_NOTICES[p.state])
              : undefined
          }
          onSubmit={p.onSubmitAdd}
          onClose={p.onCloseAdd}
        />
      )}
      {p.removeCity && (
        <Dialog
          backdrop
          panelClassName={styles.dialog}
          title="Удалить город из автовыгрузки?"
          text={
            p.removeCity.name +
            ' исчезнет из настроек обеих площадок. Резюме и подписки сохранятся.'
          }
          confirmLabel={
            p.state === 'deleting'
              ? 'Удаляем…'
              : p.state === 'deleteerror'
                ? 'Повторить удаление'
                : 'Удалить город'
          }
          confirmVariant="dangerSoft"
          confirmIcon={<Trash className="crm-element crm-icon" size={20} />}
          cancelLabel="Оставить город"
          actionsDisabled={p.state === 'deleting'}
          onConfirm={p.onConfirmRemove}
          onClose={p.onCancelRemove}
        >
          <p className="crm-element crm-text">
            Если это временно, выключите источники вместо удаления.
          </p>
          {['deleting', 'deleteerror'].includes(p.state) && (
            <ToastNotice
              title={
                p.state === 'deleting'
                  ? 'Удаляем город'
                  : p.message ||
                    'Город не удалён. Настройки сохранились. Повторите попытку.'
              }
              tone={p.state === 'deleting' ? 'warning' : 'danger'}
            />
          )}
        </Dialog>
      )}
    </section>
  );
}

function AutoloadLoading({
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
          <h2 className="crm-element crm-section-title">Города и источники</h2>
          {search}
          <p className="crm-element crm-text">
            Возраст и включение — отдельно для каждой площадки.
          </p>
        </div>
      )}
      <div
        className={`crm-element crm-layout ${styles.matrix}`}
        aria-busy="true"
        aria-label="Загрузка настроек"
      >
        {!narrow && (
          <>
            <h2 className="crm-element crm-section-title">
              Города и источники
            </h2>
            <div className={`crm-element crm-layout ${styles.desktopSearch}`}>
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
              <th scope="col" className={`crm-element ${styles.headCity}`}>
                Город
              </th>
              <th scope="col" className={`crm-element ${styles.headSource}`}>
                Work.ua
              </th>
              <th scope="col" className={`crm-element ${styles.headSource}`}>
                Robota.ua
              </th>
              <th
                scope="col"
                className={`crm-element ${styles.headActions}`}
                aria-label="Действия"
              />
            </tr>
          </thead>
          <tbody className={`crm-element crm-table-body ${styles.tbody}`}>
            {Array.from({ length: 3 }, (_, i) => (
              <tr
                className={`crm-element crm-table-row ${styles.city}`}
                key={i}
              >
                <th scope="row" className={`crm-element ${styles.cityName}`}>
                  <SkeletonBar height={28} width={100} />
                </th>
                {['work', 'robotaua'].map((source) => (
                  <td
                    className={`crm-element ${styles.sourceCell}`}
                    key={source}
                  >
                    <div className={`crm-element crm-layout ${styles.source}`}>
                      {narrow && (
                        <h3 className="crm-element crm-subheading">
                          {source === 'work' ? 'Work.ua' : 'Robota.ua'}
                        </h3>
                      )}
                      <div className={`crm-element crm-layout ${styles.ages}`}>
                        {[0, 1].map((n) => (
                          <div className="crm-element crm-layout" key={n}>
                            <SkeletonBar height={20} width={72} />
                            <SkeletonBar height={44} width="100%" />
                          </div>
                        ))}
                      </div>
                      <div
                        className={`crm-element crm-layout ${styles.toggle}`}
                      >
                        <SkeletonBar width={44} height={28} />
                        <SkeletonBar width={68} height={20} />
                      </div>
                    </div>
                  </td>
                ))}
                <td className={`crm-element ${styles.actionsCell}`}>
                  <Button
                    className={styles.remove}
                    variant="dangerSoft"
                    aria-label="Удалить город"
                    icon={<Trash className="crm-element crm-icon" size={20} />}
                    disabled
                  >
                    Удалить город
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className={`crm-element crm-text ${styles.helper}`}>
          Возраст и включение задаются отдельно для каждого источника в каждом
          городе.
        </p>
      </div>
      <div className={`crm-element crm-layout ${styles.actions}`}>
        <Button
          variant="primary"
          icon={<FloppyDisk className="crm-element crm-icon" size={20} />}
          disabled
        >
          Сохранить настройки
        </Button>
        <Button
          variant="secondary"
          icon={
            <ArrowClockwise
              className="crm-element crm-icon"
              data-refresh-icon
              size={20}
            />
          }
          disabled
        >
          Сбросить изменения
        </Button>
      </div>
    </>
  );
}
