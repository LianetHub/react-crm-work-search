import { useState } from 'react';
import { Check } from '@phosphor-icons/react';
import { Dialog } from '@/shared/ui/dialog';
import { TextField } from '@/shared/ui/text-field';
import { SelectField } from '@/shared/ui/select-field';
import { Segmented } from '@/shared/ui/segmented';
import { resumeStatusEntries } from '@/entities/candidate';
import type { CandidateLocation } from '@/app/candidate-location';
import type { CityOption, Status } from '@/shared/api/contracts';
import { candidateRowsStyles as styles } from '@/widgets/candidate-rows/styles';

const SOURCE_OPTIONS = [
  { value: 'all', label: 'Все источники' },
  { value: 'work', label: 'Work.ua' },
  { value: 'robotaua', label: 'Robota.ua' },
];
const cityOptions = (cities: CityOption[]) => [
  { value: '', label: 'Все города' },
  ...cities.map((city) => ({ value: city.code, label: city.label })),
];
export function CandidateFilters({
  state,
  cities,
  onClose,
  onApply,
}: {
  state: CandidateLocation;
  cities: CityOption[];
  onClose: () => void;
  onApply: (value: CandidateLocation) => void;
}) {
  const [draft, setDraft] = useState(state);
  return (
    <Dialog
      presentation="sheet"
      title="Фильтры"
      cancelLabel="Сбросить"
      confirmLabel="Применить"
      confirmIcon={<Check className="crm-element crm-icon" size={20} />}
      onClose={onClose}
      onCancel={() =>
        setDraft({
          ...draft,
          source: 'all',
          q: '',
          statuses: [],
          city: undefined,
        })
      }
      onConfirm={() => onApply({ ...draft, page: 1 })}
    >
      <div className={`crm-element crm-layout ${styles.filterFields}`}>
        <p className="crm-element crm-text">
          Выберите условия и примените их к списку
        </p>
        <TextField
          id="filter-search"
          clearable
          label="Поиск"
          placeholder="Имя или должность"
          value={draft.q}
          onChange={(q) => setDraft({ ...draft, q })}
        />
        <div className={`crm-element crm-layout ${styles.filterSources}`}>
          <p className="crm-element crm-text">Источник</p>
          <Segmented
            label="Источник"
            value={draft.source}
            options={SOURCE_OPTIONS.map((option) => ({
              ...option,
              label: option.value === 'all' ? 'Все' : option.label,
            }))}
            onChange={(source) =>
              setDraft({
                ...draft,
                source: source as CandidateLocation['source'],
              })
            }
          />
        </div>
        <SelectField
          id="filter-city"
          label="Город"
          value={draft.city ?? ''}
          options={cityOptions(cities)}
          onChange={(city) => setDraft({ ...draft, city: city || undefined })}
        />
        <SelectField
          id="filter-status"
          label="Статус"
          value={draft.statuses.length === 1 ? draft.statuses[0]! : ''}
          options={[
            { value: '', label: 'Все статусы' },
            ...resumeStatusEntries().map(({ code, label }) => ({
              value: code,
              label,
            })),
          ]}
          onChange={(status) =>
            setDraft({ ...draft, statuses: status ? [status as Status] : [] })
          }
        />
      </div>
    </Dialog>
  );
}
