import { useState } from 'react';
import { PlusIcon } from '@phosphor-icons/react';
import { Dialog } from '@/shared/ui/dialog';
import { TextField } from '@/shared/ui/text-field';
import { Switch } from '@/shared/ui/switch';
import { ToastNotice } from '@/shared/ui/toasts';
import { citySettingsErrors } from '@/entities/city-settings';
import type { City, CityInput, Source } from '@/shared/api/contracts';
import {
    cityCreateInput,
    emptyCityCreateDraft,
    sanitizeAgeInput,
    type CityCreateDraft,
    type SourceCreateDraft,
} from '@/features/autoload';
import styles from './autoload.module.scss';

const SOURCES: { key: Source; title: string }[] = [
    { key: 'work', title: 'Work.ua' },
    { key: 'robotaua', title: 'Robota.ua' },
];

export interface CityCreateDialogProps {
    busy: boolean;
    error?: string;
    onSubmit: (input: CityInput) => void;
    onClose: () => void;
}

export function CityCreateDialog({
    busy,
    error,
    onSubmit,
    onClose,
}: CityCreateDialogProps) {
    const [draft, setDraft] = useState<CityCreateDraft>(emptyCityCreateDraft);
    const [errors, setErrors] = useState<Record<string, string>>({});

    function patchSource(source: Source, patch: Partial<SourceCreateDraft>) {
        setDraft((old) => ({
            ...old,
            sources: {
                ...old.sources,
                [source]: { ...old.sources[source], ...patch },
            },
        }));
        setErrors({});
    }

    function confirm() {
        const input = cityCreateInput(draft);
        const nextErrors: Record<string, string> = {};

        if (!input.name) {
            nextErrors.name = 'Укажите название города';
        } else if (!input.sources?.work?.externalId) {
            nextErrors.name = 'Название должно содержать буквы или цифры';
        }

        const sources = {
            work: {
                externalId: input.sources?.work?.externalId ?? '',
                ageFrom: input.sources?.work?.ageFrom ?? null,
                ageTo: input.sources?.work?.ageTo ?? null,
                enabled: input.sources?.work?.enabled ?? false,
                remote: input.sources?.work?.remote ?? false,
                processedAt: null,
            },
            robotaua: {
                externalId: input.sources?.robotaua?.externalId ?? '',
                ageFrom: input.sources?.robotaua?.ageFrom ?? null,
                ageTo: input.sources?.robotaua?.ageTo ?? null,
                enabled: input.sources?.robotaua?.enabled ?? false,
                remote: input.sources?.robotaua?.remote ?? false,
                processedAt: null,
            },
        } satisfies City['sources'];

        for (const [field, message] of Object.entries(
            citySettingsErrors(sources),
        )) {
            nextErrors[field] = message;
        }

        if (Object.keys(nextErrors).length) {
            setErrors(nextErrors);

            return;
        }

        onSubmit(input);
    }

    return (
        <Dialog
            backdrop
            panelClassName={styles.createDialog}
            title="Добавить город"
            text="Укажите город и настройте источники."
            confirmLabel="Добавить город"
            confirmPending={busy}
            confirmIcon={
                <PlusIcon className="crm-element crm-icon" size={20} />
            }
            cancelLabel="Отмена"
            actionsDisabled={busy}
            onConfirm={confirm}
            onClose={onClose}
        >
            <div className={`crm-element crm-layout ${styles.createForm}`}>
                <TextField
                    id="city-create-name"
                    label="Название города"
                    value={draft.name}
                    onChange={(value) => {
                        setDraft((old) => ({ ...old, name: value }));
                        setErrors({});
                    }}
                    disabled={busy}
                    autoComplete="off"
                    invalid={Boolean(errors.name)}
                    error={errors.name}
                />
                {SOURCES.map(({ key, title }) => (
                    <fieldset
                        className={`crm-element crm-layout ${styles.createSource}`}
                        key={key}
                        disabled={busy}
                    >
                        <legend className="crm-element crm-subheading">
                            {title}
                        </legend>
                        <div
                            className={`crm-element crm-layout ${styles.createAges}`}
                        >
                            <TextField
                                id={`city-create-${key}-from`}
                                label="От"
                                value={draft.sources[key].ageFrom}
                                onChange={(value) =>
                                    patchSource(key, {
                                        ageFrom: sanitizeAgeInput(value),
                                    })
                                }
                                type="text"
                                inputMode="numeric"
                                disabled={busy}
                                autoComplete="off"
                                invalid={Boolean(errors[`${key}.ageFrom`])}
                                error={errors[`${key}.ageFrom`]}
                            />
                            <TextField
                                id={`city-create-${key}-to`}
                                label="До"
                                value={draft.sources[key].ageTo}
                                onChange={(value) =>
                                    patchSource(key, {
                                        ageTo: sanitizeAgeInput(value),
                                    })
                                }
                                type="text"
                                inputMode="numeric"
                                disabled={busy}
                                autoComplete="off"
                                invalid={Boolean(errors[`${key}.ageTo`])}
                                error={errors[`${key}.ageTo`]}
                            />
                            <div
                                className={`crm-element crm-layout ${styles.createToggle}`}
                            >
                                <Switch
                                    label={`${title}: включить источник`}
                                    checked={draft.sources[key].enabled}
                                    onChange={(enabled) =>
                                        patchSource(key, { enabled })
                                    }
                                    disabled={busy}
                                />
                                <span
                                    className={`crm-element crm-content ${
                                        draft.sources[key].enabled
                                            ? styles.enabled
                                            : ''
                                    }`}
                                >
                                    {draft.sources[key].enabled
                                        ? 'Включён'
                                        : 'Выключен'}
                                </span>
                            </div>
                        </div>
                        <label className={styles.remote}>
                            <input
                                className={styles.inputField}
                                type="checkbox"
                                checked={draft.sources[key].remote}
                                onChange={(event) =>
                                    patchSource(key, {
                                        remote: event.target.checked,
                                    })
                                }
                                disabled={busy}
                            />
                            Удалённая работа
                        </label>
                    </fieldset>
                ))}
                {error ? <ToastNotice title={error} tone="danger" /> : null}
            </div>
        </Dialog>
    );
}
