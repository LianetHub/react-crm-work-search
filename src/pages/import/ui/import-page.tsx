import { useLayoutEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useNavigationGuard } from '@/app/use-navigation-guard';
import { useServiceSession } from '@/app/use-service-session';
import { parseResumeLink } from '@/shared/lib/resume-link';
import { normalizedPhone } from '@/shared/lib/phone';
import type { ImportPreview, Candidate } from '@/shared/api/contracts';
import { buildQueueReview, seedQueueReview } from '@/features/queue';
import { ImportView, type ImportState } from '@/widgets/import-panel';

export function ImportPage() {
  const navigate = useNavigate();
  const cache = useQueryClient();
  const guard = useNavigationGuard();
  const { profile } = useServiceSession();

  const [url, setUrl] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<ImportState>('link');
  const [preview, setPreview] = useState<ImportPreview>();
  const [created, setCreated] = useState<Candidate>();
  const [loadedUrl, setLoadedUrl] = useState('');
  const [error, setError] = useState('');

  const lock = useRef(false);
  const alive = useRef(true);
  const completed = useRef(false);

  useLayoutEffect(() => {
    alive.current = true;

    return () => {
      alive.current = false;
    };
  }, []);

  const dirty = Boolean(url.trim() || phone);
  const busy = state === 'loading' || state === 'adding';
  const stale = Boolean(preview && url !== loadedUrl);

  useLayoutEffect(
    () =>
      guard.register({
        get dirty() {
          return !completed.current && dirty;
        },
        get busy() {
          return lock.current;
        },
        subject: 'import',
        save: async () => false,
        discard: () => {
          completed.current = true;
        },
      }),
    [guard, dirty, busy],
  );

  function reset() {
    completed.current = false;
    setUrl('');
    setPhone('');
    setPreview(undefined);
    setCreated(undefined);
    setLoadedUrl('');
    setError('');
    setState('link');
  }

  async function load() {
    if (lock.current) {
      return;
    }

    const link = parseResumeLink(url);

    if (!link) {
      setState('invalid');
      return;
    }

    lock.current = true;
    completed.current = false;
    setState('loading');
    setError('');
    setCreated(undefined);
    setPreview(undefined);

    try {
      const result = await runtime.services.import.preview(url);

      if (!alive.current) {
        return;
      }

      if (result.kind === 'ok') {
        setLoadedUrl(url);
        setPreview(result.data);
        setPhone(result.data.candidate.phone ?? '');
        setState(result.data.kind === 'duplicate' ? 'duplicate' : 'preview');
        return;
      }

      if (result.kind === 'unavailable') {
        setPreview(undefined);
        setError(result.reason);
        setState('unavailable');
        return;
      }

      setError(result.message);
      setState(
        result.code === 'network'
          ? 'offline'
          : result.status === 404
            ? 'notfound'
            : result.code === 'validation'
              ? 'invalid'
              : 'error',
      );
    } catch {
      if (alive.current) {
        setState('error');
      }
    } finally {
      lock.current = false;
    }
  }

  function startLoad() {
    if (lock.current) {
      return;
    }

    if (
      preview?.kind === 'ready' &&
      phone !== (preview.candidate.phone ?? '')
    ) {
      guard.request(() => void load());
    } else {
      void load();
    }
  }

  async function add() {
    if (lock.current || preview?.kind !== 'ready' || stale) {
      return;
    }

    if (!normalizedPhone(phone)) {
      setState('phoneinvalid');
      return;
    }

    lock.current = true;
    setState('adding');
    setError('');

    try {
      const result = await runtime.services.import.importResume({
        previewToken: preview.token,
        phone,
      });

      if (!alive.current) {
        return;
      }

      if (result.kind === 'ok') {
        completed.current = true;
        setCreated(result.data.candidate);
        setState(result.data.kind === 'created' ? 'success' : 'duplicate');

        for (const key of [
          'candidates',
          'queue',
          'queue-summary',
          'moderation',
          'audit',
          'statistics',
        ]) {
          void cache.invalidateQueries({
            queryKey: [key],
            refetchType: 'none',
          });
        }

        return;
      }

      setError(result.kind === 'unavailable' ? result.reason : result.message);

      if (result.kind === 'error' && result.fields?.phone) {
        setState('phoneinvalid');
      } else if (result.kind === 'error' && result.status === 404) {
        setState('notfound');
      } else if (result.kind === 'error' && result.code === 'network') {
        setState('offline');
      } else {
        setState('adderror');
      }
    } catch {
      if (alive.current) {
        setError('Проверьте соединение и повторите попытку');
        setState('adderror');
      }
    } finally {
      lock.current = false;
    }
  }

  const candidate = created ?? preview?.candidate;

  return (
    <ImportView
      state={state}
      url={url}
      phone={phone}
      candidate={candidate}
      stale={stale}
      error={error}
      onUrl={(value) => {
        setUrl(value);
        completed.current = false;

        if (state === 'invalid') {
          setState('link');
        }
      }}
      onPhone={(value) => {
        setPhone(value);

        if (state === 'phoneinvalid' || state === 'adderror') {
          setState('preview');
        }
      }}
      onLoad={startLoad}
      onAdd={() => void add()}
      onCancel={() => {
        if (!lock.current) {
          guard.request(reset);
        }
      }}
      onOpen={() => {
        const target =
          created ??
          (preview?.kind === 'duplicate' ? preview.candidate : undefined);

        if (target) {
          completed.current = true;
          seedQueueReview(
            cache,
            profile?.id,
            target.id,
            'all',
            'pending',
            buildQueueReview(target, [target]),
          );
          navigate('/admin/resumes/' + target.id + '?from=import');
        }
      }}
    />
  );
}
