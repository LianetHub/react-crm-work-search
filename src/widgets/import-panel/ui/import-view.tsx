import { Text, Title } from '@/shared/ui/typography';
import {
  ArrowClockwiseIcon,
  DownloadSimpleIcon,
  PlusIcon,
} from '@phosphor-icons/react';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { TextField } from '@/shared/ui/text-field';
import { ResultState } from '@/shared/ui/result-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { ToastNotice } from '@/shared/ui/toasts';
import { sourceLabel } from '@/features/queue';
import type { Candidate } from '@/shared/api/contracts';
import { DIRECT_IMPORT_PHONE_HINT, getImportResultMessage } from '../model';
import type { ImportState } from '../model';
import { ImportProfile } from './import-profile';
import styles from './import.module.scss';

type Resume = Candidate;
export type { ImportState };
export interface ImportViewProps {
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
  function getStep() {
    if (['adding', 'adderror', 'success'].includes(state)) {
      return 2;
    }
    if (advanced) {
      return 1;
    }
    return 0;
  }

  const step = getStep();
  const resultMessage = getImportResultMessage(
    state,
    candidate?.fullName ?? undefined,
    candidate ? sourceLabel(candidate.source) : undefined,
    error,
  );
  function getResultAction() {
    if (['duplicate', 'success'].includes(state)) {
      return onOpen;
    }
    if (state === 'notfound') {
      return () => document.getElementById('import-url')?.focus();
    }
    return onLoad;
  }

  function getLinkHint() {
    if (stale) {
      return 'Ссылка изменена. Проверьте её заново.';
    }
    if (state === 'invalid') {
      return 'Нужна прямая ссылка на резюме Work.ua или Robota.ua';
    }
    if (narrow) {
      return 'Work.ua и Robota.ua. Источник определяется по ссылке.';
    }
    return 'Вставьте прямую ссылку Work.ua или Robota.ua. Источник определяется автоматически.';
  }

  function renderImportResult() {
    if (state === 'loading') {
      return (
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
      );
    }
    if (hasPreview) {
      return (
        <div className={`crm-element crm-layout ${styles.columns}`}>
          {candidate ? (
            <ImportProfile candidate={candidate} />
          ) : (
            <div className={`crm-element crm-layout ${styles.urlPanel}`}>
              <Title as="h2" className="crm-element crm-section-title">
                Ссылка на резюме проверена
              </Title>
              <Text as="p" className="crm-element crm-text">
                {url}
              </Text>
              <Text as="p" className="crm-element crm-text">
                После подтверждения резюме будет загружено из источника и
                опубликовано с указанным телефоном.
              </Text>
            </div>
          )}
          <aside className={`crm-element crm-aside ${styles.confirm}`}>
            <Title as="h2" className="crm-element crm-section-title">
              Добавление в базу
            </Title>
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
            <Text
              as="p"
              className={`crm-element crm-text ${(state === 'phoneinvalid' ? styles.phoneError : undefined) ?? ''}`}
            >
              {state === 'phoneinvalid'
                ? 'Укажите полный международный номер телефона.'
                : DIRECT_IMPORT_PHONE_HINT}
            </Text>
            <Button
              variant="primary"
              disabled={Boolean(stale)}
              pending={state === 'adding'}
              pendingLabel={narrow ? 'Добавляем резюме…' : undefined}
              icon={
                state === 'adderror' && !narrow ? (
                  <ArrowClockwiseIcon
                    className="crm-element crm-icon"
                    data-refresh-icon
                    size={20}
                  />
                ) : (
                  <PlusIcon className="crm-element crm-icon" size={20} />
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
      );
    }
    return (
      state !== 'invalid' &&
      state !== 'link' && (
        <div className={`crm-element crm-layout ${styles.result}`}>
          <ResultState
            title={resultMessage.title}
            text={resultMessage.text}
            actionLabel={resultMessage.actionLabel}
            actionIcon={
              !narrow && !['duplicate', 'success'].includes(state) ? (
                <ArrowClockwiseIcon
                  className="crm-element crm-icon"
                  data-refresh-icon
                  size={20}
                />
              ) : undefined
            }
            onAction={getResultAction()}
          />
        </div>
      )
    );
  }

  return (
    <section
      className={`crm-element crm-section ${styles.page}`}
      data-import
      data-state={state}
    >
      <div
        className={`crm-element crm-layout ${styles.steps}`}
        aria-label={`Шаг ${step + 1} из 3`}
      >
        {(narrow
          ? ['1. Ссылка', '2. Проверка', '3. Добавление']
          : ['Шаг 1: Ссылка', 'Шаг 2: Проверка данных', 'Шаг 3: Добавление']
        ).map((label, i) => {
          function getTone(): 'success' | 'accent' | 'muted' {
            if (state === 'success' || (advanced && i < step)) {
              return 'success';
            }
            if (i === step) {
              return 'accent';
            }
            return 'muted';
          }

          return (
            <Badge key={label} variant="tag" tone={getTone()} label={label} />
          );
        })}
      </div>
      <form
        className={`crm-element crm-form ${styles.urlPanel} ${state === 'invalid' ? styles.invalid : ''}`}
        onSubmit={(e) => {
          e.preventDefault();
          onLoad();
        }}
      >
        <Title as="h2" className="crm-element crm-section-title">
          Ссылка на резюме
        </Title>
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
            <Text as="p" className="crm-element crm-text">
              {getLinkHint()}
            </Text>
          </div>
          <Button
            type="submit"
            variant="primary"
            icon={
              <DownloadSimpleIcon className="crm-element crm-icon" size={20} />
            }
            disabled={(!narrow && !url.trim()) || state === 'adding'}
            pending={state === 'loading'}
            pendingLabel={narrow ? 'Продолжить' : undefined}
          >
            Продолжить
          </Button>
        </div>
      </form>
      {renderImportResult()}
      {warning && state === 'direct' && (
        <ToastNotice
          key="direct-warning"
          title="Без предпросмотра"
          text={warning}
          tone="warning"
        />
      )}
      {state === 'adderror' && (
        <ToastNotice
          key={state}
          title="Не удалось добавить резюме"
          text={error || 'Попробуйте ещё раз позже.'}
          tone="danger"
        />
      )}
    </section>
  );
}
