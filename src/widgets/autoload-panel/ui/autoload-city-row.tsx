import type { FC } from 'react';
import type { City } from '@/shared/api/contracts';
import { TextField } from '@/shared/ui/text-field';
import { Switch } from '@/shared/ui/switch';
import { cityDraft, sanitizeAgeInput } from '@/features/autoload';
import type { AutoloadViewProps } from '../model/view-props';
import styles from './autoload.module.scss';

interface AutoloadCityRowProps {
    city: City;
    p: Pick<
        AutoloadViewProps,
        | 'source'
        | 'drafts'
        | 'onChange'
        | 'errors'
        | 'hiddenIds'
        | 'onHiddenChange'
        | 'dirty'
    >;
    busy: boolean;
}

export const AutoloadCityRow: FC<AutoloadCityRowProps> = ({
    city,
    p,
    busy,
}) => {
    const draft = (p.drafts[city.id] ?? cityDraft(city))[p.source];
    const hidden = p.hiddenIds.has(city.id);
    const action = hidden ? 'Вернуть' : 'Скрыть';
    const sourceLabel = p.source === 'work' ? 'Work.ua' : 'Robota.ua';
    return (
        <tr className={`crm-element ${styles.row}`} key={city.id}>
            <th
                className={`crm-element ${styles.cell} ${styles.cityName}`}
                scope="row"
            >
                <div className={styles.cityLabel}>
                    <span>{city.name}</span>
                    <button
                        type="button"
                        className={`crm-element ${styles.visibility}`}
                        aria-label={`${action} ${city.name} в списке ${sourceLabel}`}
                        title={
                            p.dirty
                                ? 'Сначала сохраните или сбросьте изменения'
                                : 'Только в этом браузере. Автовыгрузка не изменится.'
                        }
                        disabled={busy || p.dirty}
                        onClick={() => p.onHiddenChange(city.id, !hidden)}
                    >
                        {action}
                    </button>
                </div>
            </th>
            <td className={`crm-element ${styles.cell} ${styles.ageCell}`}>
                <div className={`crm-element ${styles.ages}`}>
                    {(['ageFrom', 'ageTo'] as const).map((field) => (
                        <TextField
                            key={field}
                            id={`city-${city.id}-${p.source}-${field}`}
                            label={field === 'ageFrom' ? 'От' : 'До'}
                            aria-label={`${city.name} ${sourceLabel} ${field === 'ageFrom' ? 'От' : 'До'}, лет`}
                            value={draft[field]}
                            onChange={(value) =>
                                p.onChange(city.id, p.source, {
                                    [field]: sanitizeAgeInput(value),
                                })
                            }
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            disabled={busy}
                            invalid={Boolean(
                                p.errors?.[`${city.id}.${p.source}.${field}`],
                            )}
                        />
                    ))}
                </div>
            </td>
            <td className={`crm-element ${styles.cell}`}>
                <span className={styles.mobileLabel}>Формат работы</span>
                <label className={styles.remote}>
                    <input
                        className={styles.inputField}
                        type="checkbox"
                        aria-label={`${city.name} ${sourceLabel} Удалённая работа`}
                        disabled={busy}
                        checked={draft.remote}
                        onChange={(event) =>
                            p.onChange(city.id, p.source, {
                                remote: event.target.checked,
                            })
                        }
                    />
                    Удалённо
                </label>
            </td>
            <td className={`crm-element ${styles.cell}`}>
                <div className={`crm-element ${styles.toggle}`}>
                    <Switch
                        label={`${city.name} ${sourceLabel}`}
                        checked={draft.enabled}
                        onChange={(enabled) =>
                            p.onChange(city.id, p.source, { enabled })
                        }
                        disabled={busy}
                    />
                    <span className="crm-element">
                        {draft.enabled ? 'Включена' : 'Выключена'}
                    </span>
                </div>
            </td>
        </tr>
    );
};
