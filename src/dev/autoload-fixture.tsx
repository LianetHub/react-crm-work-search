import { useSearchParams } from 'react-router-dom';
import { Trash } from '@phosphor-icons/react';
import { Shell } from '@/widgets/shell';
import { Dialog } from '@/shared/ui/dialog';
import { AutoloadView, type AutoloadState } from '@/widgets/autoload-panel';
import { cityDraft } from '@/features/autoload';
import { autoloadPanelStyles as styles } from '@/widgets/autoload-panel/styles';
import { seed } from '@/shared/mocks/seed';

export function AutoloadFixture() {
  const [params] = useSearchParams(),
    state = (params.get('state') ?? 'ready') as AutoloadState,
    noop = () => {};
  const cities = state === 'empty' ? [] : seed().cities,
    drafts = Object.fromEntries(cities.map((c) => [c.id, cityDraft(c)]));
  if (state === 'invalid' && drafts[1]) {
    drafts[1].work.ageFrom = '10';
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
        cities={state === 'search-empty' ? [] : state === 'empty' ? [] : cities}
        hasCities={state !== 'empty'}
        drafts={drafts}
        query={
          ['search-empty', 'adding', 'adderror', 'duplicate'].includes(state)
            ? 'Хар'
            : ''
        }
        addOpen={['adding', 'adderror', 'duplicate'].includes(state)}
        removeCity={
          ['delete', 'deleting', 'deleteerror'].includes(state)
            ? cities[1]
            : undefined
        }
        onQuery={noop}
        onOpenAdd={noop}
        onCloseAdd={noop}
        onSubmitAdd={noop}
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
