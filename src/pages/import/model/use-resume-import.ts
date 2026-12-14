import { useLayoutEffect, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useNavigationGuard } from '@/app/hooks';
import { parseResumeLink } from '@/shared/lib/resume-link';
import { normalizedPhone } from '@/shared/lib/phone';
import { useToasts } from '@/shared/ui/toasts';
import type { ImportViewProps } from '@/widgets/import-panel';

export function useResumeImport(): ImportViewProps {
    const cache = useQueryClient();
    const guard = useNavigationGuard();
    const { notify } = useToasts();
    const [url, setUrl] = useState('');
    const source = parseResumeLink(url)?.source;
    const [searchCityId, setSearchCityId] = useState<number>();
    const [cityError, setCityError] = useState('');
    const [phone, setPhone] = useState('');
    const [pending, setPending] = useState(false);
    const [urlError, setUrlError] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const lock = useRef(false);
    const alive = useRef(true);
    const completed = useRef(false);
    const dirty = Boolean(url.trim() || phone || searchCityId);

    useLayoutEffect(() => {
        alive.current = true;
        return () => {
            alive.current = false;
        };
    }, []);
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
        [guard, dirty, pending],
    );

    async function submit() {
        if (lock.current) {
            return;
        }
        const link = parseResumeLink(url);
        const validPhone = normalizedPhone(phone);
        setUrlError(
            link ? '' : 'Укажите ссылку на резюме Work.ua или Robota.ua.',
        );
        setPhoneError(
            validPhone ? '' : 'Укажите полный международный номер телефона.',
        );
        setCityError(link && !searchCityId ? 'Выберите город поиска' : '');
        if (!link || !validPhone || !searchCityId) {
            return;
        }
        lock.current = true;
        setPending(true);
        try {
            const result = await runtime.services.import.importResume({
                source: link.source,
                searchCityId,
                externalId: link.externalId,
                phone: validPhone,
            });
            if (!alive.current) {
                return;
            }
            if (result.kind !== 'ok') {
                if (result.kind === 'error') {
                    setCityError(result.fields?.search_city_id ?? '');
                    setPhoneError(result.fields?.phone ?? '');
                    setUrlError(
                        result.fields?.external_id ??
                            result.fields?.source ??
                            '',
                    );
                }
                notify({
                    title: 'Не удалось добавить резюме',
                    text:
                        result.kind === 'unavailable'
                            ? result.reason
                            : result.message,
                    tone: 'danger',
                });
                return;
            }
            completed.current = true;
            setUrl('');
            setSearchCityId(undefined);
            setPhone('');
            notify({ title: 'Резюме добавлено', tone: 'success' });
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
        } catch {
            if (alive.current) {
                notify({
                    title: 'Не удалось добавить резюме',
                    text: 'Проверьте соединение и попробуйте ещё раз.',
                    tone: 'danger',
                });
            }
        } finally {
            lock.current = false;
            if (alive.current) {
                setPending(false);
            }
        }
    }

    return {
        url,
        source,
        searchCityId,
        cityError,
        onCity: (id) => {
            setSearchCityId(id);
            setCityError('');
            completed.current = false;
        },
        phone,
        pending,
        urlError,
        phoneError,
        onUrl: (value) => {
            if (parseResumeLink(value)?.source !== source) {
                setSearchCityId(undefined);
                setCityError('');
            }
            setUrl(value);
            setUrlError('');
            completed.current = false;
        },
        onPhone: (value) => {
            setPhone(value);
            setPhoneError('');
            completed.current = false;
        },
        onSubmit: () => void submit(),
    };
}
