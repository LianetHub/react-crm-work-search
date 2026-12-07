import { useLayoutEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/use-service-session';
import { useNavigationGuard } from '@/app/use-navigation-guard';
import { useToasts } from '@/shared/ui/toasts';
import type { Result } from '@/shared/api/contracts';

export function useSupportContact(owner?: string) {
  const cache = useQueryClient();
  const { notify } = useToasts();
  const key = ['settings', owner, 'support'];
  return useQuery({
    queryKey: key,
    queryFn: async () => {
      const result = await runtime.services.settings.support();
      const previous = cache.getQueryData<typeof result>(key);
      if (result.kind !== 'ok' && previous?.kind === 'ok') {
        notify({
          title:
            'Не удалось обновить контакт поддержки. Используем ранее загруженный.',
          tone: 'danger',
        });
        throw new Error(
          result.kind === 'error' ? result.message : result.reason,
        );
      }
      return result;
    },
    enabled: Boolean(owner),
    staleTime: 30_000,
  });
}
export function useTelegramSettings() {
  const { profile } = useServiceSession();
  const cache = useQueryClient();
  const key = ['settings', profile?.id, 'telegram'];
  return useQuery({
    queryKey: key,
    queryFn: async () => {
      const result = await runtime.services.settings.telegram();
      const previous = cache.getQueryData<typeof result>(key);
      if (result.kind !== 'ok' && previous?.kind === 'ok') {
        throw new Error(
          result.kind === 'error' ? result.message : result.reason,
        );
      }
      return result;
    },
    enabled: profile?.role === 'admin',
    refetchInterval: 5000,
  });
}
export function useTelegramDelivery() {
  const { profile } = useServiceSession();
  return useQuery({
    queryKey: ['settings', profile?.id, 'delivery'],
    queryFn: () => runtime.services.settings.delivery(),
    enabled: profile?.role === 'admin',
    refetchInterval: 5000,
  });
}
export function useSettingsAction(section: 'support' | 'telegram') {
  const { profile } = useServiceSession();
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [failure, setFailure] = useState<{
    message: string;
    conflict: boolean;
  }>();
  const { notify } = useToasts();
  const cache = useQueryClient();
  async function run<T>(
    operation: () => Promise<Result<T>>,
    title: string,
    commit?: (data: T) => void,
  ): Promise<boolean> {
    if (locked.current) {
      return false;
    }
    locked.current = true;
    setBusy(true);
    setFailure(undefined);
    try {
      const result = await operation();
      if (result.kind !== 'ok') {
        const message =
          result.kind === 'error' ? result.message : result.reason;
        setFailure({
          message,
          conflict: result.kind === 'error' && result.status === 409,
        });
        notify({ title: message, tone: 'danger' });
        return false;
      }
      if (
        result.data &&
        typeof result.data === 'object' &&
        'revision' in result.data
      ) {
        cache.setQueryData(['settings', profile?.id, section], result);
      }
      commit?.(result.data);
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['settings'] }),
        cache.invalidateQueries({ queryKey: ['audit'] }),
      ]);
      notify({ title, tone: 'success' });
      return true;
    } catch {
      setFailure({
        message: 'Не удалось сохранить изменения. Повторите попытку.',
        conflict: false,
      });
      notify({ title: 'Не удалось выполнить действие', tone: 'danger' });
      return false;
    } finally {
      locked.current = false;
      setBusy(false);
    }
  }
  return { busy, failure, run, clearFailure: () => setFailure(undefined) };
}
export function useSettingsGuard(
  dirty: boolean,
  busy: boolean,
  save: () => Promise<boolean>,
  discard: () => void,
  confirmBeforeSave = false,
) {
  const { register } = useNavigationGuard();
  useLayoutEffect(() =>
    register({
      dirty,
      busy,
      subject: 'application-settings',
      save,
      discard,
      confirmBeforeSave,
    }),
  );
}
