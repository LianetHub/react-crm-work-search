import { useLayoutEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession, useNavigationGuard } from '@/app/hooks';
import type { Role } from '@/shared/api/contracts';
import { useToasts } from '@/shared/ui/toasts';

interface AccountDraft {
    username: string;
    telegram: string;
    role: Role;
}

export function useAccountDetail(id: number) {
    const { profile, refresh } = useServiceSession();
    const { register } = useNavigationGuard();
    const cache = useQueryClient();
    const { notify } = useToasts();
    const query = useQuery({
        queryKey: ['account', profile?.id, id],
        queryFn: () => runtime.services.accounts.detail(id),
        enabled: profile?.canManageAccounts === true,
    });
    const account = query.data?.kind === 'ok' ? query.data.data : undefined;
    const [draft, setDraft] = useState<Partial<AccountDraft>>();
    const [password, setPassword] = useState('');
    const [pending, setPending] = useState<'profile' | 'password'>();
    const lock = useRef(false);
    const activeOwner = useRef(profile?.id);
    useLayoutEffect(() => {
        activeOwner.current = profile?.id;
        return () => {
            activeOwner.current = undefined;
        };
    }, [profile?.id]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const canEdit = profile?.canManageAccounts === true;
    const value: AccountDraft = {
        username: account?.username ?? '',
        telegram: account?.telegram ?? '',
        role: account?.role ?? 'client',
        ...draft,
    };
    const dirty = Boolean(draft || password);
    useLayoutEffect(
        () =>
            register({
                dirty,
                busy: Boolean(pending),
                subject: 'account',
                save: async () => false,
                discard: () => {
                    setDraft(undefined);
                    setPassword('');
                },
            }),
        [register, dirty, pending],
    );

    async function save(kind: 'profile' | 'password') {
        if (!canEdit || !account || lock.current) {
            return;
        }
        if (kind === 'profile' && !value.username.trim()) {
            setErrors({ username: 'Введите логин' });
            return;
        }
        if (kind === 'profile' && value.telegram.trim().length > 255) {
            setErrors({ telegram: 'Укажите не более 255 символов' });
            return;
        }
        if (kind === 'password' && !password) {
            setErrors({ password: 'Введите пароль' });
            return;
        }
        lock.current = true;
        setPending(kind);
        setErrors({});
        try {
            const patch: Partial<AccountDraft> = {};
            if (value.username.trim() !== account.username) {
                patch.username = value.username.trim();
            }
            if (value.telegram.trim() !== (account.telegram ?? '')) {
                patch.telegram = value.telegram.trim();
            }
            if (value.role !== account.role) {
                patch.role = value.role;
            }
            const result =
                kind === 'profile'
                    ? await runtime.services.accounts.update(id, patch)
                    : await runtime.services.accounts.password(id, password);
            if (activeOwner.current !== profile?.id) {
                return;
            }
            if (result.kind !== 'ok') {
                if (result.kind === 'error') {
                    setErrors({ ...result.fields });
                }
                notify({
                    title: 'Не удалось сохранить изменения',
                    text:
                        result.kind === 'error'
                            ? result.message
                            : 'Попробуйте позже.',
                    tone: 'danger',
                });
                return;
            }
            if (kind === 'profile') {
                if (result.data) {
                    cache.setQueryData(['account', profile?.id, id], {
                        ...result,
                        data: { ...account, ...result.data },
                    });
                }
                setDraft(undefined);
            } else {
                setPassword('');
            }
            void cache.invalidateQueries({ queryKey: ['accounts'] });
            void cache.invalidateQueries({ queryKey: ['audit'] });
            notify({
                title:
                    kind === 'password'
                        ? 'Пароль изменён'
                        : 'Изменения сохранены',
                tone: 'success',
            });
            if (kind === 'profile' && String(id) === profile?.id) {
                await refresh();
            }
        } catch {
            if (activeOwner.current !== profile?.id) {
                return;
            }
            notify({
                title: 'Не удалось сохранить изменения',
                text: 'Попробуйте позже.',
                tone: 'danger',
            });
        } finally {
            lock.current = false;
            setPending(undefined);
        }
    }

    return {
        query,
        account,
        canEdit,
        value,
        password,
        errors,
        pending,
        change: (patch: Partial<AccountDraft>) =>
            setDraft((current) => ({ ...current, ...patch })),
        setPassword,
        save,
    };
}
