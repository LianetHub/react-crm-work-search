import { SearchCityField } from '@/features/candidates';
import type { FC } from 'react';
import type { Candidate } from '@/shared/api/contracts';
import { Dialog } from '@/shared/ui/dialog';
import { TextField } from '@/shared/ui/text-field';
import { ResumeFields } from '@/features/queue';
import { textFields, useResumeEdit } from '../model/use-resume-edit';
import styles from './resume-edit.module.scss';
interface ResumeEditProps {
    candidate: Candidate;
    onSaved: (saved: Candidate) => void;
    onClose: () => void;
}
export const ResumeEdit: FC<ResumeEditProps> = ({
    candidate,
    onSaved,
    onClose,
}) => {
    const { value, change, busy, error, save, dirty } = useResumeEdit(
        candidate,
        onSaved,
        onClose,
    );
    return (
        <Dialog
            panelClassName={styles.panel}
            title={`Редактирование резюме №\u00a0${candidate.id}`}
            onClose={onClose}
            disableBackdropClose
            cancelLabel="Отмена"
            confirmLabel="Сохранить"
            actionsDisabled={busy}
            confirmPending={busy}
            confirmDisabled={!dirty}
            onConfirm={() => void save()}
        >
            <div className={styles.fields}>
                <SearchCityField
                    id="edit-search-city"
                    source={candidate.source}
                    value={value.searchCityId}
                    onChange={(searchCityId) => change({ searchCityId })}
                    disabled={busy}
                />
                {textFields.map(([key, label]) =>
                    key === 'education' || key === 'experience' ? (
                        <label className={styles.labelField} key={key}>
                            {label}
                            <textarea
                                className={styles.textareaField}
                                value={value[key] ?? ''}
                                disabled={busy}
                                onChange={(event) =>
                                    change({
                                        [key]: event.target.value || null,
                                    })
                                }
                            />
                        </label>
                    ) : (
                        <TextField
                            key={key}
                            id={'edit-' + key}
                            label={label}
                            disabled={busy}
                            value={value[key] ?? ''}
                            onChange={(text) => change({ [key]: text || null })}
                        />
                    ),
                )}
                <TextField
                    id="edit-age"
                    label="Возраст"
                    inputMode="numeric"
                    disabled={busy}
                    value={value.age?.toString() ?? ''}
                    onChange={(text) => {
                        if (/^\d{0,3}$/.test(text)) {
                            change({ age: text ? Number(text) : null });
                        }
                    }}
                />
                <ResumeFields
                    id="edit-gender"
                    gender={value.gender}
                    photo={value.photo}
                    existingPhoto={candidate.photoUrl}
                    disabled={busy}
                    onPhoto={(photo) => change({ photo })}
                    onGender={(gender) => change({ gender })}
                />
                {candidate.photoUrl && !value.photo && (
                    <label className={styles.labelField}>
                        <input
                            type="checkbox"
                            disabled={busy}
                            checked={value.photo === null}
                            onChange={(event) =>
                                change({
                                    photo: event.target.checked
                                        ? null
                                        : undefined,
                                })
                            }
                        />{' '}
                        Удалить загруженное фото. Фото из источника может
                        остаться.
                    </label>
                )}
                {error && <span role="alert">{error}</span>}
            </div>
        </Dialog>
    );
};
