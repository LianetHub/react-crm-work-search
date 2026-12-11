import type { FC } from 'react';
import { Link } from 'react-router-dom';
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
        'source' | 'drafts' | 'regions' | 'onChange' | 'errors'
    >;
    busy: boolean;
}

export const AutoloadCityRow: FC<AutoloadCityRowProps> = ({
    city,
    p,
    busy,
}) => {
    const draft = (p.drafts[city.id] ?? cityDraft(city))[p.source];
    const sourceLabel = p.source === 'work' ? 'Work.ua' : 'Robota.ua';
    return (
        <tr className={`crm-element ${styles.row}`} key={city.id}>
            <th
                className={`crm-element ${styles.cell} ${styles.cityName}`}
                scope="row"
            >
                {city.name}
            </th>
            {p.regions ? (
                (['work', 'robotaua'] as const).map((source) => (
                    <td
                        key={source}
                        className={`crm-element ${styles.cell} ${styles.regionSource}`}
                    >
                        <span className={`crm-element ${styles.mobileLabel}`}>
                            {source === 'work' ? 'Work.ua' : 'Robota.ua'}
                        </span>
                        {city.sources[source].externalId.trim() ? (
                            <Link
                                className={`crm-element ${styles.link}`}
                                to={`/admin/autoload?source=${source}`}
                            >
                                Подключён
                            </Link>
                        ) : (
                            'Не подключён'
                        )}
                    </td>
                ))
            ) : (
                <>
                    <td className={`crm-element ${styles.cell}`}>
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
                                        p.errors?.[
                                            `${city.id}.${p.source}.${field}`
                                        ],
                                    )}
                                />
                            ))}
                        </div>
                    </td>
                    <td
                        className={`crm-element ${styles.cell} ${styles.toggleCell}`}
                    >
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
                </>
            )}
        </tr>
    );
};
