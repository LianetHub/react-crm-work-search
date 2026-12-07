import { useSearchParams } from 'react-router-dom';
import { Trash } from '@phosphor-icons/react';
import { Shell } from '@/widgets/shell';
import { Dialog } from '@/shared/ui/dialog';
import { AutoloadView, type AutoloadState } from '@/widgets/autoload-panel';
import { cityDraft } from '@/features/autoload';
import { autoloadPanelStyles as styles } from '@/widgets/autoload-panel/styles';
import { seed } from '@/shared/mocks/seed';
import { DEMO_CITY_CATALOG } from '@/shared/mocks/city-catalog';
export function AutoloadFixture() {
  const [params] = useSearchParams(),
    state = (params.get('state') ?? 'ready') as AutoloadState,
    noop = () => {};
  const cities = state === 'empty' ? [] : seed().cities,
    drafts = Object.fromEntries(cities.map((c) => [c.id, cityDraft(c)]));
  if (state === 'invalid' && drafts[1]) {
    drafts[1].work.ageFrom = '70';
  }
  return (
    <Shell
      activePath="/admin/autoload"
      profile={{
        id: '001',
        username: 'figma',
        displayName: 'Ирина',
        role: 'admin',
      }}
      avatarLabel="ИС"
      onLogout={noop}
    >
      <AutoloadView
        state={state}
        cities={cities}
        drafts={drafts}
        query={
          [
            'search',
            'search-empty',
            'search-error',
            'adding',
            'adderror',
          ].includes(state)
            ? 'Хар'
            : ''
        }
        options={state === 'search' ? [DEMO_CITY_CATALOG[4]] : []}
        removeCity={
          ['delete', 'deleting', 'deleteerror'].includes(state)
            ? cities[1]
            : undefined
        }
        onQuery={noop}
        onSelect={noop}
        onAdd={noop}
        onChange={noop}
        onSave={noop}
        onReset={noop}
        onRemove={noop}
        onConfirmRemove={noop}
        onCancelRemove={noop}
        onRetry={noop}
      />
      {state === 'unsaved' && (
        <Dialog
          backdrop
          panelClassName={styles.dialog}
          title="Уйти без сохранения?"
          text="Изменения возраста и источников ещё не сохранены."
          confirmLabel="Уйти без сохранения"
          confirmVariant="dangerSoft"
          confirmIcon={<Trash className="crm-element crm-icon" size={20} />}
          cancelLabel="Остаться"
          onConfirm={noop}
          onClose={noop}
        >
          <p className="crm-element crm-text">
            Остаться — продолжить редактирование. Уйти — сбросить несохранённое.
          </p>
        </Dialog>
      )}
    </Shell>
  );
}
