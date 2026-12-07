import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/use-service-session';
import { useNavigationGuard } from '@/app/use-navigation-guard';
import { citySettingsErrors } from '@/entities/city-settings';
import {
  ok,
  type City,
  type CatalogCityOption,
  type CityPatch,
  type Result,
  type Source,
} from '@/shared/api/contracts';
import { AutoloadView, type AutoloadState } from '@/widgets/autoload-panel';
import {
  cityDraft,
  type CityDraft,
  type SourceDraft,
} from '@/features/autoload';
const age = (value: string) =>
  value.trim() === '' ? null : /^\d+$/.test(value.trim()) ? Number(value) : NaN;
const patched = (city: City, draft: CityDraft): City => ({
  ...city,
  sources: {
    work: {
      ...city.sources.work,
      ageFrom: age(draft.work.ageFrom),
      ageTo: age(draft.work.ageTo),
      enabled: draft.work.enabled,
    },
    robotaua: {
      ...city.sources.robotaua,
      ageFrom: age(draft.robotaua.ageFrom),
      ageTo: age(draft.robotaua.ageTo),
      enabled: draft.robotaua.enabled,
    },
  },
});
async function readCities(): Promise<Result<City[]>> {
  const items: City[] = [];
  let page = 1;
  while (true) {
    const result = await runtime.services.cities.list({ page, pageSize: 100 });
    if (result.kind !== 'ok') {
      return result;
    }
    items.push(...result.data.items);
    if (page >= result.data.totalPages) {
      return ok(items);
    }
    if (!result.data.items.length) {
      return {
        kind: 'error',
        code: 'http',
        status: 502,
        message: 'Сервис вернул неполный список городов',
      };
    }
    page++;
  }
}
const failed = (): Result<never> => ({
  kind: 'error',
  code: 'network',
  message: 'Проверьте соединение и повторите попытку',
});
export function AutoloadPage({ embedded = false }: { embedded?: boolean }) {
  const { profile } = useServiceSession();
  const cache = useQueryClient();
  const guard = useNavigationGuard();

  const key = ['autoload-cities', profile?.id];

  const data = useQuery({
    queryKey: key,
    queryFn: readCities,
    enabled: profile?.role === 'admin',
    refetchOnWindowFocus: false,
  });

  const cities = data.data?.kind === 'ok' ? data.data.data : [];

  const [drafts, setDrafts] = useState<Record<number, CityDraft>>({});
  const [query, setQuery] = useState('');
  const [searchText, setSearchText] = useState('');
  const [selected, setSelected] = useState<CatalogCityOption>();
  const [operation, setOperation] = useState<AutoloadState>();
  const [message, setMessage] = useState<string>();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [removeCity, setRemoveCity] = useState<City>();

  const lock = useRef(false);
  const alive = useRef(true);
  const discarded = useRef(false);

  useLayoutEffect(() => {
    alive.current = true;

    return () => {
      alive.current = false;
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setSearchText(query.trim()), 180);

    return () => clearTimeout(timer);
  }, [query]);

  const search = useQuery({
    queryKey: ['autoload-catalog', profile?.id, searchText],
    queryFn: () => runtime.services.cities.search(searchText),
    enabled: Boolean(searchText) && !selected,
    refetchOnWindowFocus: false,
  });

  const options =
    searchText === query.trim() && search.data?.kind === 'ok'
      ? search.data.data
      : [];

  const dirtyCities = cities.filter(
    (c) =>
      drafts[c.id] &&
      JSON.stringify(drafts[c.id]) !== JSON.stringify(cityDraft(c)),
  );
  const dirty = dirtyCities.length > 0;
  const busy = ['saving', 'adding', 'deleting'].includes(operation ?? '');

  useLayoutEffect(
    () =>
      guard.register({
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
  const searchError =
    search.data?.kind === 'unavailable'
      ? search.data.reason
      : search.data?.kind === 'error'
        ? search.data.message
        : search.isError
          ? 'Не удалось загрузить справочник'
          : undefined;
  const state: AutoloadState =
    operation ??
    (data.isPending
      ? 'loading'
      : data.data?.kind === 'unavailable'
        ? 'unavailable'
        : data.isError
          ? 'error'
          : data.data?.kind === 'error'
            ? data.data.code === 'network'
              ? 'offline'
              : 'error'
            : searchError && query && !selected
              ? 'search-error'
              : searchText &&
                  query === searchText &&
                  !selected &&
                  !search.isFetching &&
                  search.data?.kind === 'ok' &&
                  !options.length
                ? 'search-empty'
                : !cities.length
                  ? 'empty'
                  : 'ready');
  function updateCities(fn: (items: City[]) => City[]) {
    cache.setQueryData<Result<City[]>>(key, (old) =>
      old?.kind === 'ok' ? ok(fn(old.data)) : old,
    );
    void cache.invalidateQueries({ queryKey: ['audit'], refetchType: 'none' });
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
    const snapshots = dirtyCities.map((c) => patched(c, drafts[c.id])),
      invalid: Record<string, string> = {};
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
        const patch: CityPatch = {
          sources: {
            work: {
              ageFrom: city.sources.work.ageFrom,
              ageTo: city.sources.work.ageTo,
              enabled: city.sources.work.enabled,
            },
            robotaua: {
              ageFrom: city.sources.robotaua.ageFrom,
              ageTo: city.sources.robotaua.ageTo,
              enabled: city.sources.robotaua.enabled,
            },
          },
        };
        try {
          return {
            city,
            result: await runtime.services.cities.update(city.id, patch),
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
    const succeeded = outcomes.filter((o) => o.result.kind === 'ok'),
      failedItems = outcomes.filter((o) => o.result.kind !== 'ok');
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
    setOperation(
      failedItems.length
        ? succeeded.length
          ? 'partial'
          : 'saveerror'
        : 'success',
    );
    if (failedItems.length) {
      setMessage(
        (succeeded.length
          ? succeeded.map((o) => o.city.name).join(', ') + ' — сохранено. '
          : '') +
          failedItems.map((o) => o.city.name).join(', ') +
          ' — не сохранено. Изменения остались для повтора.',
      );
    }
  }
  async function add() {
    if (lock.current) {
      return;
    }
    if (!selected) {
      setMessage('Выберите город из результатов поиска.');
      return;
    }
    lock.current = true;
    setOperation('adding');
    setMessage('Добавляем ' + selected.name + '… Дождитесь завершения.');
    let result: Result<City>;
    try {
      result = await runtime.services.cities.create({
        name: selected.name,
        catalogKey: selected.key,
      });
    } catch {
      result = failed();
    }
    lock.current = false;
    if (!alive.current) {
      return;
    }
    if (result.kind === 'ok') {
      updateCities((items) => [...items, result.data]);
      setQuery('');
      setSearchText('');
      setSelected(undefined);
      setOperation('success');
      setMessage(
        'Город добавлен. Укажите возраст и включите нужные источники, затем сохраните настройки.',
      );
    } else {
      setOperation(
        result.kind === 'error' && result.status === 409
          ? 'duplicate'
          : 'adderror',
      );
      setMessage(
        result.kind === 'unavailable' ? result.reason : result.message,
      );
    }
  }
  async function remove() {
    if (lock.current || !removeCity) {
      return;
    }
    const target = removeCity;
    lock.current = true;
    setOperation('deleting');
    setMessage(undefined);
    let result: Result<void>;
    try {
      result = await runtime.services.cities.remove(target.id);
    } catch {
      result = failed();
    }
    lock.current = false;
    if (!alive.current) {
      return;
    }
    if (result.kind === 'ok') {
      updateCities((items) => items.filter((c) => c.id !== target.id));
      setDrafts((old) =>
        Object.fromEntries(
          Object.entries(old).filter(([id]) => Number(id) !== target.id),
        ),
      );
      setRemoveCity(undefined);
      setOperation(undefined);
    } else {
      setOperation('deleteerror');
      setMessage(
        result.kind === 'unavailable' ? result.reason : result.message,
      );
    }
  }
  return (
    <AutoloadView
      embedded={embedded}
      state={state}
      cities={cities}
      drafts={drafts}
      query={query}
      options={options}
      selected={selected}
      searchPending={Boolean(query) && !selected && search.isFetching}
      searchError={searchError}
      message={
        message ??
        (data.data?.kind === 'unavailable' ? data.data.reason : undefined)
      }
      errors={errors}
      removeCity={removeCity}
      onQuery={(q) => {
        if (lock.current) {
          return;
        }
        setQuery(q);
        setSelected(undefined);
        setOperation(undefined);
        setMessage(undefined);
      }}
      onSelect={(option) => {
        setSelected(option);
        setQuery(option.name);
        setOperation(undefined);
        setMessage(undefined);
      }}
      onAdd={() => void add()}
      onChange={change}
      onSave={() => void save()}
      onReset={() => {
        if (!lock.current) {
          setDrafts({});
          setErrors({});
          setOperation(undefined);
          setMessage(undefined);
        }
      }}
      onRemove={(city) => {
        if (!lock.current) {
          setRemoveCity(city);
          setOperation('delete');
          setMessage(undefined);
        }
      }}
      onConfirmRemove={() => void remove()}
      onCancelRemove={() => {
        if (!lock.current) {
          setRemoveCity(undefined);
          setOperation(undefined);
          setMessage(undefined);
        }
      }}
      onRetry={() => {
        setOperation(undefined);
        void data.refetch();
      }}
    />
  );
}
