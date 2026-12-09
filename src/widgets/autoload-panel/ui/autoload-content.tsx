import type { FC, ReactNode } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import {
    ArrowClockwiseIcon,
    FloppyDiskIcon,
    TrashIcon,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { Switch } from '@/shared/ui/switch';
import { ResultState } from '@/shared/ui/result-state';
import styles from './autoload.module.scss';
import { cityDraft, sanitizeAgeInput } from '@/features/autoload';
import { getAutoloadResultMessage } from '../model';
import { AutoloadLoading } from './autoload-loading';
import type { AutoloadViewProps } from '../model/view-props';
import type { useAutoloadView } from '../model/use-autoload-view';

interface AutoloadContentProps {
    p: AutoloadViewProps;
    model: ReturnType<typeof useAutoloadView>;
    search: ReactNode;
}

export const AutoloadContent: FC<AutoloadContentProps> = ({
    p,
    model,
    search,
}) => {
    const { narrow, busy, result, notice, hasCities } = model;

    function renderCityActions() {
        if (!hasCities) {
            return (
                <div className={`crm-element crm-layout ${styles.empty}`}>
                    <ResultState
                        title="Города ещё не добавлены"
                        text="Добавьте город и укажите возраст с включением источников."
                        actionLabel="Добавить город"
                        onAction={p.onOpenAdd}
                    />
                </div>
            );
        }
        if (p.dirty) {
            return (
                <div
                    className={`crm-element crm-layout ${styles.actions}`}
                    role="group"
                    aria-label="Несохранённые настройки"
                >
                    <Button
                        variant="primary"
                        icon={
                            <FloppyDiskIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        }
                        disabled={busy}
                        pending={p.state === 'saving'}
                        onClick={p.onSave}
                    >
                        Сохранить настройки
                    </Button>
                    <Button
                        variant="secondary"
                        icon={
                            <ArrowClockwiseIcon
                                className="crm-element crm-icon"
                                data-refresh-icon
                                size={20}
                            />
                        }
                        disabled={busy}
                        onClick={p.onReset}
                    >
                        Сбросить изменения
                    </Button>
                </div>
            );
        }

        return null;
    }

    if (p.state === 'loading') {
        return <AutoloadLoading narrow={narrow} search={search} />;
    }
    if (result) {
        return (
            <div className={`crm-element crm-layout ${styles.result}`}>
                <ResultState
                    {...getAutoloadResultMessage(p.state, p.message)}
                    onAction={p.onRetry}
                />
            </div>
        );
    }

    return (
        <>
            {narrow && (
                <div className={`crm-element crm-layout ${styles.mobileAdd}`}>
                    <Title as="h2" className="crm-element crm-section-title">
                        Города и источники
                    </Title>
                    {search}
                </div>
            )}
            {notice &&
                !busy &&
                p.state !== 'search-empty' &&
                !p.removeCity &&
                !p.addOpen &&
                (p.state === 'invalid' ? (
                    <Text
                        as="p"
                        className={`crm-element crm-text ${styles.notice}`}
                        role="alert"
                    >
                        {notice}
                    </Text>
                ) : (
                    <ToastNotice
                        title={notice}
                        tone={p.state === 'success' ? 'success' : 'danger'}
                    />
                ))}
            <div className={`crm-element crm-layout ${styles.matrix}`}>
                {!narrow && (
                    <>
                        <Title
                            as="h2"
                            className="crm-element crm-section-title"
                        >
                            Города и источники
                        </Title>
                        <div
                            className={`crm-element crm-layout ${styles.desktopSearch}`}
                        >
                            {search}
                        </div>
                    </>
                )}
                {p.cities.length > 0 && (
                    <table
                        className={`crm-element crm-table ${styles.table}`}
                        aria-label="Города и источники"
                    >
                        <thead className={`crm-element ${styles.thead}`}>
                            <tr className={`crm-element ${styles.headRow}`}>
                                <th
                                    scope="col"
                                    className={`crm-element ${styles.headCity}`}
                                >
                                    Город
                                </th>
                                <th
                                    scope="col"
                                    className={`crm-element ${styles.headSource}`}
                                >
                                    Work.ua
                                </th>
                                <th
                                    scope="col"
                                    className={`crm-element ${styles.headSource}`}
                                >
                                    Robota.ua
                                </th>
                                <th
                                    scope="col"
                                    className={`crm-element ${styles.headActions}`}
                                    aria-label="Действия"
                                />
                            </tr>
                        </thead>
                        <tbody
                            className={`crm-element crm-table-body ${styles.tbody}`}
                        >
                            {p.cities.map((city) => {
                                const draft =
                                    p.drafts[city.id] ?? cityDraft(city);

                                return (
                                    <tr
                                        className={`crm-element crm-table-row ${styles.city}`}
                                        key={city.id}
                                    >
                                        <th
                                            scope="row"
                                            className={`crm-element ${styles.cityName}`}
                                        >
                                            {city.name}
                                        </th>
                                        {(['work', 'robotaua'] as const).map(
                                            (source) => (
                                                <td
                                                    className={`crm-element ${styles.sourceCell}`}
                                                    key={source}
                                                >
                                                    <div
                                                        className={`crm-element crm-layout ${styles.source}`}
                                                    >
                                                        <Title
                                                            as="h3"
                                                            className="crm-element crm-subheading"
                                                        >
                                                            {source === 'work'
                                                                ? 'Work.ua'
                                                                : 'Robota.ua'}
                                                        </Title>
                                                        <div
                                                            className={`crm-element crm-layout ${styles.ages}`}
                                                        >
                                                            {(
                                                                [
                                                                    'ageFrom',
                                                                    'ageTo',
                                                                ] as const
                                                            ).map((key) => (
                                                                <TextField
                                                                    key={key}
                                                                    id={
                                                                        'city-' +
                                                                        city.id +
                                                                        '-' +
                                                                        source +
                                                                        '-' +
                                                                        key
                                                                    }
                                                                    label={
                                                                        key ===
                                                                        'ageFrom'
                                                                            ? 'От'
                                                                            : 'До'
                                                                    }
                                                                    aria-label={
                                                                        city.name +
                                                                        ' ' +
                                                                        (source ===
                                                                        'work'
                                                                            ? 'Work.ua'
                                                                            : 'Robota.ua') +
                                                                        ' ' +
                                                                        (key ===
                                                                        'ageFrom'
                                                                            ? 'От, лет'
                                                                            : 'До, лет')
                                                                    }
                                                                    value={
                                                                        draft[
                                                                            source
                                                                        ][key]
                                                                    }
                                                                    onChange={(
                                                                        value,
                                                                    ) =>
                                                                        p.onChange(
                                                                            city.id,
                                                                            source,
                                                                            {
                                                                                [key]: sanitizeAgeInput(
                                                                                    value,
                                                                                ),
                                                                            },
                                                                        )
                                                                    }
                                                                    type="text"
                                                                    inputMode="numeric"
                                                                    autoComplete="off"
                                                                    disabled={
                                                                        busy
                                                                    }
                                                                    invalid={Boolean(
                                                                        p
                                                                            .errors?.[
                                                                            city.id +
                                                                                '.' +
                                                                                source +
                                                                                '.' +
                                                                                key
                                                                        ],
                                                                    )}
                                                                />
                                                            ))}
                                                        </div>
                                                        <div
                                                            className={`crm-element crm-layout ${styles.toggle}`}
                                                        >
                                                            <Switch
                                                                label={
                                                                    city.name +
                                                                    ' ' +
                                                                    (source ===
                                                                    'work'
                                                                        ? 'Work.ua'
                                                                        : 'Robota.ua')
                                                                }
                                                                checked={
                                                                    draft[
                                                                        source
                                                                    ].enabled
                                                                }
                                                                onChange={(
                                                                    enabled,
                                                                ) =>
                                                                    p.onChange(
                                                                        city.id,
                                                                        source,
                                                                        {
                                                                            enabled,
                                                                        },
                                                                    )
                                                                }
                                                                disabled={busy}
                                                            />
                                                            <span
                                                                className={`crm-element crm-content ${(draft[source].enabled ? styles.enabled : '') ?? ''}`}
                                                            >
                                                                {draft[source]
                                                                    .enabled
                                                                    ? 'Включён'
                                                                    : 'Выключен'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>
                                            ),
                                        )}
                                        <td
                                            className={`crm-element ${styles.actionsCell}`}
                                        >
                                            <Button
                                                className={styles.remove}
                                                variant="dangerSoft"
                                                aria-label="Удалить город"
                                                icon={
                                                    <TrashIcon
                                                        className="crm-element crm-icon"
                                                        size={20}
                                                    />
                                                }
                                                disabled={busy}
                                                onClick={() => p.onRemove(city)}
                                            >
                                                Удалить город
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>
            {renderCityActions()}
        </>
    );
};
