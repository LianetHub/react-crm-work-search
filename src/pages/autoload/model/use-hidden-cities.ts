import { useMemo, useSyncExternalStore } from 'react';
import type { Source } from '@/shared/api/contracts';
import { useToasts } from '@/shared/ui/toasts';

const CHANGE_EVENT = 'crm-hidden-cities-change';

function subscribe(onChange: () => void) {
    window.addEventListener('storage', onChange);
    window.addEventListener(CHANGE_EVENT, onChange);
    return () => {
        window.removeEventListener('storage', onChange);
        window.removeEventListener(CHANGE_EVENT, onChange);
    };
}

function readIds(stored: string | null) {
    const ids = new Set<number>();
    if (!stored) {
        return ids;
    }
    for (const token of stored.split(',')) {
        const id = Number(token);
        if (Number.isSafeInteger(id) && id > 0) {
            ids.add(id);
        }
    }
    return ids;
}

export function useHiddenCities(owner: string | undefined, source: Source) {
    const { notify } = useToasts();
    const key = `crm-hidden-cities:${owner}:${source}`;
    const stored = useSyncExternalStore(subscribe, () => {
        try {
            return owner ? localStorage.getItem(key) : null;
        } catch {
            return null;
        }
    });
    const hiddenIds = useMemo(() => readIds(stored), [stored]);

    function setHidden(id: number, hidden: boolean) {
        if (!owner) {
            return;
        }
        try {
            const ids = readIds(localStorage.getItem(key));
            if (hidden) {
                ids.add(id);
            } else {
                ids.delete(id);
            }
            if (ids.size) {
                localStorage.setItem(key, [...ids].join(','));
            } else {
                localStorage.removeItem(key);
            }
        } catch {
            notify({
                title: 'Не удалось сохранить видимость города в браузере',
                tone: 'danger',
            });
            return;
        }
        window.dispatchEvent(new Event(CHANGE_EVENT));
        notify({
            title: hidden
                ? 'Город скрыт в этом браузере'
                : 'Город возвращён в список',
            text: hidden
                ? 'Автовыгрузка не изменилась. Вернуть город можно через фильтр «Скрытые».'
                : undefined,
            tone: 'success',
        });
    }
    return { hiddenIds, setHidden };
}
