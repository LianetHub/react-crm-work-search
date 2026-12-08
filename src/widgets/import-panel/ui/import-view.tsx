import { ArrowClockwise, DownloadSimple, Plus } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { TextField } from '@/shared/ui/text-field';
import { ResultState } from '@/shared/ui/result-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { ToastNotice } from '@/shared/ui/toasts';
import { PageHeader } from '@/shared/ui/page-header';
import { sourceLabel } from '@/features/queue';
import type { Candidate } from '@/shared/api/contracts';
import { DIRECT_IMPORT_PHONE_HINT, getImportResultMessage } from '../model';
import type { ImportState } from '../model';
import { ImportProfile } from './import-profile';
import styles from './import.module.scss';

type Resume = Candidate;
export type { ImportState };
export interface ImportViewProps {
  modeControl?: ReactNode;
  state: ImportState;
  url: string;
  phone: string;
  candidate?: Resume;
  error?: string;
  warning?: string;
  stale?: boolean;
  onUrl: (value: string) => void;
  onPhone: (value: string) => void;
  onLoad: () => void;
  onAdd: () => void;
  onCancel: () => void;
  onOpen: () => void;
}
export function ImportView({
  modeControl,
  state,
  url,
  phone,
  candidate,
  error,
  warning,
  stale,
  onUrl,
  onPhone,
  onLoad,
  onAdd,
  onCancel,
  onOpen,
}: ImportViewProps) {
  const narrow = useNarrowViewport();
  const busy = state === 'loading' || state === 'adding';
  const hasPreview = ['direct', 'adding', 'adderror', 'phoneinvalid'].includes(
    state,
  );
  const advanced = hasPreview || state === 'duplicate' || state === 'success';
  const step = ['adding', 'adderror', 'success'].includes(state)
    ? 2
    : advanced
      ? 1
      : 0;
  const resultMessage = getImportResultMessage(
    state,
    candidate?.fullName ?? undefined,
    candidate ? sourceLabel(candidate.source) : undefined,
    error,
  );
  return (
    <section
      className={`crm-element crm-section ${styles.page}`}
      data-import
      data-state={state}
    >
      <PageHeader
        title="Добавить резюме"
        subtitle={
          narrow
            ? 'Ручная загрузка из Work.ua и Robota.ua'
            : 'Ручная загрузка резюме из Work.ua и Robota.ua'
        }
        className={styles.heading}
      />
      {modeControl}
      <div
        className={`crm-element crm-layout ${styles.steps}`}
        aria-label={`Шаг ${step + 1} из 3`}
      >
        {(narrow
          ? ['1. Ссылка', '2. Проверка', '3. Добавление']
          : ['Шаг 1: Ссылка', 'Шаг 2: Проверка данных', 'Шаг 3: Добавление']
        ).map((label, i) => (
          <Badge
            key={label}
            variant="tag"
            tone={
              state === 'success' || (advanced && i < step)
                ? 'success'
                : i === step
                  ? 'accent'
                  : 'muted'
            }
            label={label}
          />
        ))}
      </div>
      <form
        className={`crm-element crm-form ${styles.urlPanel} ${state === 'invalid' ? styles.invalid : ''}`}
        onSubmit={(e) => {
          e.preventDefault();
          onLoad();
        }}
      >
        <h2 className="crm-element crm-section-title">Ссылка на резюме</h2>
        <div className={`crm-element crm-layout ${styles.urlRow}`}>
          <div className={`crm-element crm-layout ${styles.urlField}`}>
            <TextField
              id="import-url"
              label="Прямая ссылка на резюме"
              value={url}
              onChange={onUrl}
              placeholder="Вставьте ссылку Work.ua или Robota.ua"
              disabled={busy}
              autoComplete="off"
              invalid={state === 'invalid'}
            />
            <p className="crm-element crm-text">
              {stale
                ? 'Ссылка изменена. Проверьте её заново.'
                : state === 'invalid'
                  ? 'Нужна прямая ссылка на резюме Work.ua или Robota.ua'
                  : narrow
                    ? 'Work.ua и Robota.ua. Источник определяется по ссылке.'
                    : 'Вставьте прямую ссылку Work.ua или Robota.ua. Источник определяется автоматически.'}
            </p>
          </div>
          <Button
            type="submit"
            variant="primary"
            icon={<DownloadSimple className="crm-element crm-icon" size={20} />}
            disabled={(!narrow && !url.trim()) || state === 'adding'}
            pending={state === 'loading'}
            pendingLabel={narrow ? 'Продолжить' : undefined}
          >
            Продолжить
          </Button>
        </div>
      </form>
      {state === 'link' ? (
        <div className={`crm-element crm-layout ${styles.empty}`}>
          <h2 className="crm-element crm-section-title">
            Здесь появится резюме
          </h2>
          <p className="crm-element crm-text">
            {narrow
              ? 'Вставьте прямую ссылку и укажите телефон'
              : 'Вставьте прямую ссылку Work.ua или Robota.ua и укажите телефон'}
          </p>
          <small className="crm-element crm-metadata">
            После подтверждения резюме будет загружено и сразу добавлено в базу
          </small>
        </div>
      ) : state === 'loading' ? (
        <>
          <div className={`crm-element crm-layout ${styles.desktopLoading}`}>
            <Skeleton variant="card" />
          </div>
          <div
            className={`crm-element crm-layout ${styles.mobileLoading}`}
            aria-busy="true"
            aria-label="Загрузка резюме"
          >
            {Array.from({ length: 8 }, (_, i) => (
              <span className="crm-element crm-content" key={i} />
            ))}
          </div>
        </>
      ) : hasPreview ? (
        <div className={`crm-element crm-layout ${styles.columns}`}>
          {candidate ? (
            <ImportProfile candidate={candidate} />
          ) : (
            <div className={`crm-element crm-layout ${styles.urlPanel}`}>
              <h2 className="crm-element crm-section-title">
                Ссылка на резюме проверена
              </h2>
              <p className="crm-element crm-text">{url}</p>
              <p className="crm-element crm-text">
                После подтверждения резюме будет загружено из источника и
                опубликовано с указанным телефоном.
              </p>
            </div>
          )}
          <aside className={`crm-element crm-aside ${styles.confirm}`}>
            <h2 className="crm-element crm-section-title">Добавление в базу</h2>
            <TextField
              id="import-phone"
              type="tel"
              label="Телефон кандидата"
              value={phone}
              onChange={onPhone}
              placeholder="+380 __ ___ __ __"
              autoComplete="tel"
              disabled={busy}
              invalid={state === 'phoneinvalid'}
            />
            <p
              className={`crm-element crm-text ${(state === 'phoneinvalid' ? styles.phoneError : undefined) ?? ''}`}
            >
              {state === 'phoneinvalid'
                ? 'Укажите полный международный номер телефона.'
                : DIRECT_IMPORT_PHONE_HINT}
            </p>
            <Button
              variant="primary"
              disabled={Boolean(stale)}
              pending={state === 'adding'}
              pendingLabel={narrow ? 'Добавляем резюме…' : undefined}
              icon={
                state === 'adderror' && !narrow ? (
                  <ArrowClockwise
                    className="crm-element crm-icon"
                    data-refresh-icon
                    size={20}
                  />
                ) : (
                  <Plus className="crm-element crm-icon" size={20} />
                )
              }
              onClick={onAdd}
            >
              {state === 'adderror'
                ? 'Повторить добавление'
                : 'Добавить резюме в базу'}
            </Button>
            <Button variant="secondary" disabled={busy} onClick={onCancel}>
              Отменить
            </Button>
          </aside>
        </div>
      ) : (
        state !== 'invalid' && (
          <div className={`crm-element crm-layout ${styles.result}`}>
            <ResultState
              title={resultMessage.title}
              text={resultMessage.text}
              actionLabel={resultMessage.actionLabel}
              actionIcon={
                !narrow && !['duplicate', 'success'].includes(state) ? (
                  <ArrowClockwise
                    className="crm-element crm-icon"
                    data-refresh-icon
                    size={20}
                  />
                ) : undefined
              }
              onAction={
                ['duplicate', 'success'].includes(state)
                  ? onOpen
                  : state === 'notfound'
                    ? () => document.getElementById('import-url')?.focus()
                    : onLoad
              }
            />
          </div>
        )
      )}
      {warning && state === 'direct' && (
        <ToastNotice
          key="direct-warning"
          title="Без предпросмотра"
          text={warning}
          tone="warning"
        />
      )}
      {['adding', 'adderror'].includes(state) && (
        <ToastNotice
          key={state}
          title={
            state === 'adding'
              ? 'Добавляем резюме'
              : 'Не удалось добавить резюме'
          }
          text={
            state === 'adding'
              ? 'Проверяем данные и сохраняем запись'
              : error || 'Загруженные данные остались на экране'
          }
          tone={state === 'adding' ? 'warning' : 'danger'}
        />
      )}
    </section>
  );
}
