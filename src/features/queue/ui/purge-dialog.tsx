import { Text } from '@/shared/ui/typography';
import { ToastNotice, useToasts } from '@/shared/ui/toasts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useBlocker } from 'react-router-dom';
import { Dialog } from '@/shared/ui/dialog';
import { runtime } from '@/app/runtime';
import { useNarrowViewport } from '@/shared/lib/hooks';
import type { PurgePreview, Result, Source } from '@/shared/api/contracts';
import { sourceLabel } from '../model/queue-location';
import { queuePanelStyles as styles } from '@/widgets/queue-panel/styles';

export type PurgeState =
  | 'preview'
  | 'confirm'
  | 'purging'
  | 'purge-error'
  | 'conflict'
  | 'unavailable';
export interface PurgeDialogProps {
  state: PurgeState;
  preview?: PurgePreview;
  sources: readonly Source[];
  onClose: () => void;
  onConfirm: () => void;
  message?: string;
}
export function PurgeDialog({
  state,
  preview,
  sources,
  onClose,
  onConfirm,
  message,
}: PurgeDialogProps) {
  const narrow = useNarrowViewport();
  const busy = state === 'preview' || state === 'purging';
  function getPurgeMessage() {
    switch (state) {
      case 'conflict':
        return 'Состав изменился. Проверьте новый объём и подтвердите ещё раз.';
      case 'purge-error':
        return 'Не удалось очистить выгрузку. Проверьте объём перед повтором.';
      case 'purging':
        return 'Очищаем выгрузку. Дождитесь завершения операции.';
      case 'preview':
        return 'Рассчитываем точный объём очистки…';
      case 'unavailable':
        return 'Очистка пока не подключена к серверу.';
      default:
        return 'Проверьте объём перед подтверждением.';
    }
  }

  const text = message || getPurgeMessage();
  function getConfirmLabel():
    | 'Очищаем…'
    | 'Проверить и повторить'
    | 'Повторить'
    | 'Очистить выгрузку' {
    switch (state) {
      case 'purging':
        return 'Очищаем…';
      case 'purge-error':
        if (narrow) {
          return 'Проверить и повторить';
        }
        return 'Повторить';
      default:
        return 'Очистить выгрузку';
    }
  }

  function getJournalText() {
    if (narrow) {
      return 'Одобренные резюме и клиентские данные сохранятся. Действие запишется в журнал.';
    }
    if (state === 'conflict') {
      return text;
    }
    return 'Действие будет записано в историю с вашим именем и временем выполнения.';
  }

  return (
    <>
      <Dialog
        backdrop
        panelClassName={styles.purgePanel}
        icon="trash"
        title="Очистить текущую выгрузку?"
        text={
          narrow
            ? 'Все неодобренные резюме за всё время, включая пропущенные.'
            : 'Все неодобренные резюме за всё время, включая пропущенные. Одобренные резюме и клиентские данные сохранятся.'
        }
        cancelLabel="Отмена"
        onClose={onClose}
        confirmVariant="danger"
        confirmPending={state === 'purging'}
        confirmLabel={getConfirmLabel()}
        onConfirm={onConfirm}
        actionsDisabled={busy}
        confirmDisabled={
          state === 'unavailable' ||
          (!preview?.count && state !== 'purge-error')
        }
      >
        <div className={`crm-element crm-layout ${styles.purgeBody}`}>
          <div className={`crm-element crm-layout ${styles.volume}`}>
            <div className="crm-element crm-layout">
              <Text as="small" className="crm-element crm-metadata">
                Источник
              </Text>
              <Text as="p" className="crm-element crm-text">
                {sources.map(sourceLabel).join(' и ')}
              </Text>
            </div>
            {preview && (
              <div className="crm-element crm-layout">
                <Text as="small" className="crm-element crm-metadata">
                  Записей
                </Text>
                <Text as="strong" className="crm-element crm-emphasis">
                  {preview.count}
                  {narrow && ' резюме'}
                </Text>
              </div>
            )}
          </div>
          <Text as="p" className={`crm-element crm-text ${styles.journal}`}>
            {getJournalText()}
          </Text>
          {(['preview', 'unavailable'].includes(state) ||
            (narrow && state === 'conflict')) && (
            <Text
              as="p"
              className={`crm-element crm-text ${styles.message}`}
              role={
                state === 'purge-error' || state === 'unavailable'
                  ? 'alert'
                  : 'status'
              }
            >
              {text}
            </Text>
          )}
        </div>
      </Dialog>
      {state === 'purge-error' && (
        <ToastNotice
          title="Не удалось очистить выгрузку"
          text={text}
          tone="danger"
        />
      )}
    </>
  );
}

export function PurgeController({
  sources,
  onClose,
  onDone,
}: {
  sources: readonly Source[];
  onClose: () => void;
  onDone: () => void;
}) {
  const { notify } = useToasts();
  const [state, setState] = useState<PurgeState>('preview');
  const [preview, setPreview] = useState<PurgePreview>();
  const [message, setMessage] = useState('');
  const mounted = useRef(true),
    locked = useRef(false),
    generation = useRef(0);
  const blocker = useBlocker(() => locked.current);
  useEffect(() => {
    if (blocker.state === 'blocked') {
      blocker.reset();
    }
  }, [blocker]);
  useEffect(() => {
    const unload = (e: BeforeUnloadEvent) => {
      if (locked.current) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', unload);
    return () => window.removeEventListener('beforeunload', unload);
  }, []);
  const fail = useCallback(
    (
      result: Exclude<Result<unknown>, { kind: 'ok' }>,
      previewFailed = false,
    ) => {
      setState(result.kind === 'unavailable' ? 'unavailable' : 'purge-error');
      function getFailureMessage() {
        if (result.kind === 'unavailable') {
          return result.reason;
        }
        if (previewFailed) {
          return 'Не удалось рассчитать объём очистки. Повторите проверку.';
        }
        return 'Не удалось очистить выгрузку. Проверьте объём перед повтором.';
      }

      setMessage(getFailureMessage());
    },
    [],
  );
  const loadPreview = useCallback(
    async (conflict = false) => {
      const request = ++generation.current;
      locked.current = true;
      try {
        const result = await runtime.services.moderation.previewPurge({
          sources,
        });
        if (!mounted.current || request !== generation.current) {
          return;
        }
        if (result.kind === 'ok') {
          setPreview(result.data);
          setState(conflict ? 'conflict' : 'confirm');
        } else {
          fail(result, true);
        }
      } catch {
        if (mounted.current && request === generation.current) {
          setState('purge-error');
          setMessage(
            'Не удалось рассчитать объём очистки. Повторите проверку.',
          );
        }
      } finally {
        if (request === generation.current) {
          locked.current = false;
        }
      }
    },
    [sources, fail],
  );
  async function review(conflict = false) {
    setState('preview');
    setMessage('');
    setPreview(undefined);
    await loadPreview(conflict);
  }
  // The async loader only updates state after awaiting the service. This ref is a request epoch, not a DOM node.
  // eslint-disable-next-line react/set-state-in-effect, react-hooks/exhaustive-deps
  useEffect(() => {
    mounted.current = true;
    void loadPreview();
    return () => {
      mounted.current = false;
      generation.current++;
    };
  }, [loadPreview]); // Source/account changes remount this controller.
  async function confirm() {
    if (locked.current) {
      return;
    }
    if (state === 'purge-error') {
      await review();
      return;
    }
    if (!preview?.count || !['confirm', 'conflict'].includes(state)) {
      return;
    }
    locked.current = true;
    setState('purging');
    setMessage('');
    try {
      const result = await runtime.services.moderation.purge({
        sources,
        confirmationToken: preview.token,
      });
      if (!mounted.current) {
        return;
      }
      if (result.kind === 'ok') {
        notify({ title: 'Выгрузка очищена', tone: 'success' });
        onDone();
        onClose();
      } else if (result.kind === 'error' && result.status === 409) {
        await review(true);
      } else {
        fail(result);
      }
    } catch {
      if (mounted.current) {
        setState('purge-error');
        setMessage(
          'Не удалось очистить выгрузку. Проверьте объём перед повтором.',
        );
      }
    } finally {
      locked.current = false;
    }
  }
  return (
    <PurgeDialog
      state={state}
      preview={preview}
      sources={sources}
      message={message}
      onClose={() => {
        if (!locked.current) {
          onClose();
        }
      }}
      onConfirm={() => void confirm()}
    />
  );
}
