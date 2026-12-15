import { useToasts } from '@/shared/ui/toasts';
import { useSearchParams } from 'react-router-dom';
import { useLayoutEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession, useNavigationGuard } from '@/app/hooks';
import { citySettingsErrors } from '@/entities/city-settings';
import {
    ok,
    type City,
    type CityInput,
    type CityPatch,
    type Result,
    type Source,
} from '@/shared/api/contracts';
import type {
    AutoloadViewProps,
    AutoloadState,
} from '@/widgets/autoload-panel';

import {
    cityDraft,
    isNationwide,
    type CityDraft,
    type SourceDraft,
} from '@/features/autoload';

function cityChanges(original: City, next: CityInput): CityPatch {
    const sources: NonNullable<CityPatch['sources']> = {};
    for (const source of ['work', 'robotaua'] as const) {
        const changes: NonNullable<CityPatch['sources']>[Source] = {};
        for (const field of [
            'ageFrom',
            'ageTo',
            'enabled',
            'remote',
            'externalId',
        ] as const) {
            const value = next.sources?.[source]?.[field];
            if (
                value !== undefined &&
                value !== original.sources[source][field]
            ) {
                Object.assign(changes, { [field]: value });
            }
        }
        if (Object.keys(changes).length) {
            sources[source] = changes;
        }
    }
    return { sources };
}

const patched = (city: City, draft: CityDraft): City => ({
    ...city,
    sources: {
        work: {
            ...city.sources.work,
            ageFrom: age(draft.work.ageFrom),
            ageTo: age(draft.work.ageTo),
            enabled: draft.work.enabled,
            remote: draft.work.remote,
        },
        robotaua: {
            ...city.sources.robotaua,
            ageFrom: age(draft.robotaua.ageFrom),
            ageTo: age(draft.robotaua.ageTo),
            enabled: draft.robotaua.enabled,
            remote: draft.robotaua.remote,
        },
    },
});

const failed = (): Result<never> => ({
    kind: 'error',
    code: 'network',
    message: 'Проверьте соединение и повторите попытку',
});

const EMPTY_CITIES: City[] = [];

function filterCities(cities: City[], query: string): City[] {
    const needle = query.trim().toLocaleLowerCase('ru-UA');

    if (!needle) {
        return cities;
    }

    return cities.filter((city) =>
        city.name.toLocaleLowerCase('ru-UA').includes(needle),
    );
}

const age = (value: string) => {
    if (value.trim() === '') {
        return null;
    }
    if (/^\d+$/.test(value.trim())) {
        return Number(value);
    }

    return NaN;
};

// The Regions editor needs both sets to keep drafts when switching filters
// and to find an existing nationwide record even when it is hidden.
async function loadRegions(): Promise<Result<City[]>> {
    const [visible, hidden] = await Promise.all([
        runtime.services.cities.list(),
        runtime.services.cities.list(true),
    ]);
    if (visible.kind !== 'ok') {
        return visible;
    }
    if (hidden.kind !== 'ok') {
        return hidden;
    }
    const ids = new Set(visible.data.map((city) => city.id));
    if (hidden.data.some((city) => ids.has(city.id))) {
        return {
            kind: 'error',
            code: 'contract',
            message: 'Видимость городов изменилась. Обновите список.',
        };
    }
    return ok(
        [...visible.data, ...hidden.data].sort(
            (a, b) => a.name.localeCompare(b.name, 'uk') || a.id - b.id,
        ),
    );
}

export function useAutoloadPage(): AutoloadViewProps {
    const { profile } = useServiceSession();
    const [params, setParams] = useSearchParams();
    const source: Source =
        params.get('source') === 'robotaua' ? 'robotaua' : 'work';

    const cache = useQueryClient();
    const { notify } = useToasts();

    const guard = useNavigationGuard();

    const key = ['autoload-cities', profile?.id];

    const data = useQuery({
        queryKey: key,
        queryFn: loadRegions,
        enabled: profile?.role === 'admin',
        refetchOnWindowFocus: false,
    });

    const cities = data.data?.kind === 'ok' ? data.data.data : EMPTY_CITIES;

    const [drafts, setDrafts] = useState<Record<number, CityDraft>>({});

    const [query, setQuery] = useState('');

    const [dialog, setDialog] = useState<'city' | 'nationwide'>();
    const nationwide = dialog === 'nationwide';
    const remoteCity = cities.find(isNationwide);

    const [operation, setOperation] = useState<AutoloadState>();

    const [message, setMessage] = useState<string>();

    const [errors, setErrors] = useState<Record<string, string>>({});

    const lock = useRef(false);

    const alive = useRef(true);

    const discarded = useRef(false);

    const [visibility, setVisibility] = useState('enabled');
    const visibleCities = filterCities(cities, query).filter((city) => {
        if (visibility === 'hidden') {
            return city.isHidden;
        }
        if (city.isHidden || city.id === remoteCity?.id) {
            return false;
        }
        return (
            visibility === 'all' ||
            city.sources[source].enabled === (visibility === 'enabled')
        );
    });

    useLayoutEffect(() => {
        alive.current = true;

        return () => {
            alive.current = false;
        };
    }, []);

    const dirtyCities = cities.filter(
        (c) =>
            drafts[c.id] &&
            JSON.stringify(drafts[c.id]) !== JSON.stringify(cityDraft(c)),
    );

    const dirty = dirtyCities.length > 0;

    const busy = ['saving', 'adding', 'deleting', 'visibility-saving'].includes(
        operation ?? '',
    );

    useLayoutEffect(
        () =>
            guard.register({
                preserveDraftOnSearchChange: true,
                get dirty() {
                    return !discarded.current && dirty;
                },
                get busy() {
                    return lock.current;
                },
                subject: 'settings',
                save: async () => false,
                discard: () => {
                    discarded.current = true;
                    setDrafts({});
                },
            }),
        [guard, dirty, busy],
    );

    function getLoadState(): AutoloadState {
        if (data.isPending) {
            return 'loading';
        }
        if (data.data?.kind === 'unavailable') {
            return 'unavailable';
        }
        if (data.isError) {
            return 'error';
        }
        if (data.data?.kind === 'error') {
            if (data.data.code === 'network') {
                return 'offline';
            }

            return 'error';
        }
        if (
            !cities.some((city) => city.isHidden || city.id !== remoteCity?.id)
        ) {
            return 'empty';
        }
        if (!visibleCities.length) {
            return 'search-empty';
        }

        return 'ready';
    }

    const state: AutoloadState = operation ?? getLoadState();

    function updateCities(fn: (items: City[]) => City[]) {
        cache.setQueryData<Result<City[]>>(key, (old) =>
            old?.kind === 'ok' ? ok(fn(old.data)) : old,
        );
        for (const key of [
            'candidate-cities',
            'queue',
            'queue-summary',
            'candidates',
            'statistics',
            'audit',
        ]) {
            void cache.invalidateQueries({
                queryKey: [key],
                refetchType: 'none',
            });
        }
    }

    async function setHidden(id: number, isHidden: boolean) {
        if (lock.current || dirty) {
            return;
        }
        lock.current = true;
        setOperation('visibility-saving');
        setMessage(undefined);
        try {
            await cache.cancelQueries({ queryKey: key });
            const result = await runtime.services.cities.update(id, {
                isHidden,
            });
            if (
                result.kind !== 'ok' ||
                result.data.id !== id ||
                result.data.isHidden !== isHidden
            ) {
                if (alive.current) {
                    notify({
                        title: isHidden
                            ? 'Не удалось скрыть город'
                            : 'Не удалось вернуть город',
                        text:
                            result.kind === 'error'
                                ? result.message
                                : 'Обновите список и повторите попытку.',
                        tone: 'danger',
                    });
                }
                return;
            }
            updateCities((items) =>
                items.map((city) => (city.id === id ? result.data : city)),
            );
            if (alive.current) {
                notify({
                    title: isHidden
                        ? 'Город скрыт для обоих источников'
                        : 'Город возвращён в список',
                    text: isHidden
                        ? 'Вернуть город можно через фильтр «Скрытые». Автовыгрузка не изменилась.'
                        : undefined,
                    tone: 'success',
                });
            }
        } catch {
            if (alive.current) {
                notify({
                    title: 'Не удалось изменить видимость города',
                    text: 'Повторите попытку.',
                    tone: 'danger',
                });
            }
        } finally {
            lock.current = false;
            if (alive.current) {
                setOperation(undefined);
            }
        }
    }

    function change(id: number, source: Source, patch: Partial<SourceDraft>) {
        if (lock.current) {
            return;
        }

        const city = cities.find((c) => c.id === id);

        if (!city) {
            return;
        }

        discarded.current = false;
        setDrafts((old) => {
            const before = old[id] ?? cityDraft(city);

            return {
                ...old,
                [id]: { ...before, [source]: { ...before[source], ...patch } },
            };
        });
        setOperation(undefined);
        setMessage(undefined);
        setErrors({});
    }

    async function save() {
        if (lock.current || !dirtyCities.length) {
            return;
        }

        const snapshots = dirtyCities.map((c) => patched(c, drafts[c.id]));
        const invalid: Record<string, string> = {};

        for (const city of snapshots) {
            for (const [field, error] of Object.entries(
                citySettingsErrors(city.sources),
            )) {
                invalid[`${city.id}.${field}`] = error;
            }
        }

        if (Object.keys(invalid).length) {
            setErrors(invalid);
            setOperation('invalid');

            return;
        }

        lock.current = true;
        setOperation('saving');
        setMessage(undefined);
        setErrors({});

        const outcomes = await Promise.all(
            snapshots.map(async (city) => {
                const original = cities.find((item) => item.id === city.id)!;
                const patch = cityChanges(original, city);
                try {
                    return {
                        city,
                        result: await runtime.services.cities.update(
                            city.id,
                            patch,
                        ),
                    };
                } catch {
                    return { city, result: failed() };
                }
            }),
        );

        lock.current = false;

        if (!alive.current) {
            return;
        }

        const succeeded = outcomes.filter((o) => o.result.kind === 'ok');
        const failedItems = outcomes.filter((o) => o.result.kind !== 'ok');

        updateCities((items) =>
            items.map((c) => {
                const saved = succeeded.find((o) => o.city.id === c.id);

                return saved?.result.kind === 'ok' ? saved.result.data : c;
            }),
        );
        setDrafts((old) =>
            Object.fromEntries(
                Object.entries(old).filter(
                    ([id]) => !succeeded.some((o) => o.city.id === Number(id)),
                ),
            ),
        );

        for (const { city, result } of failedItems) {
            if (result.kind === 'error' && result.fields) {
                for (const [field, error] of Object.entries(result.fields)) {
                    invalid[`${city.id}.${field}`] = error;
                }
            }
        }

        setErrors(invalid);

        function getSaveState(): AutoloadState {
            if (failedItems.length) {
                if (succeeded.length) {
                    return 'partial';
                }

                return 'saveerror';
            }

            return 'success';
        }

        setOperation(getSaveState());
    }

    async function add(input: CityInput) {
        if (lock.current) {
            return;
        }

        lock.current = true;
        setOperation('adding');
        setMessage(undefined);

        let result: Result<City>;

        try {
            if (nationwide && remoteCity) {
                const patch = cityChanges(remoteCity, input);
                if (!Object.keys(patch.sources!).length) {
                    lock.current = false;
                    setOperation(undefined);
                    setDialog(undefined);
                    return;
                }
                result = await runtime.services.cities.update(
                    remoteCity.id,
                    patch,
                );
            } else {
                result = await runtime.services.cities.create(input);
            }
        } catch {
            result = failed();
        }

        lock.current = false;

        if (!alive.current) {
            return;
        }

        if (result.kind === 'ok') {
            updateCities((items) =>
                nationwide && remoteCity
                    ? items.map((item) =>
                          item.id === remoteCity.id ? result.data : item,
                      )
                    : [...items, result.data],
            );
            if (!nationwide) {
                setVisibility('all');
            }
            setDialog(undefined);
            setOperation('success');
            setMessage(
                nationwide
                    ? 'Настройки удалённой работы сохранены.'
                    : 'Город добавлен.',
            );

            return;
        }

        setOperation(
            result.kind === 'error' && result.status === 409
                ? 'duplicate'
                : 'adderror',
        );
        setMessage(
            result.kind === 'unavailable' ? result.reason : result.message,
        );
    }

    return {
        source,
        onSource: (next) => {
            if (!lock.current) {
                setOperation(undefined);
                setParams({ source: next });
            }
        },
        state,
        cities: visibleCities,
        onHiddenChange: (id, hidden) => void setHidden(id, hidden),
        visibility,
        onVisibility: (value) => {
            setOperation(undefined);
            setVisibility(value);
        },
        hasCities: cities.some(
            (city) => city.isHidden || city.id !== remoteCity?.id,
        ),
        dirty,
        drafts,
        query,
        addOpen: Boolean(dialog),
        nationwide,
        remoteCity,
        message:
            message ??
            (data.data?.kind === 'unavailable' ? data.data.reason : undefined),
        errors,
        onQuery: (value) => {
            if (lock.current) {
                return;
            }

            setQuery(value);
            setOperation(undefined);
            setMessage(undefined);
        },
        onOpenAdd: (remote = false) => {
            if (!lock.current) {
                setDialog(remote ? 'nationwide' : 'city');
                setOperation(undefined);
                setMessage(undefined);
            }
        },
        onCloseAdd: () => {
            if (!lock.current) {
                setDialog(undefined);
                setOperation(undefined);
                setMessage(undefined);
            }
        },
        onSubmitAdd: (input) => void add(input),
        onChange: change,
        onSave: () => void save(),
        onReset: () => {
            if (!lock.current) {
                setDrafts({});
                setErrors({});
                setOperation(undefined);
                setMessage(undefined);
            }
        },
        onRetry: () => {
            setOperation(undefined);
            void data.refetch();
        },
    };
}
