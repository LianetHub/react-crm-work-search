import type { FC } from 'react';
import { useState } from 'react';
import type { Candidate } from '@/shared/api/contracts';
import { photoError } from '@/shared/lib';
import { SelectField } from '@/shared/ui/select-field';
import styles from './resume-fields.module.scss';
interface ResumeFieldsProps {
    gender: Candidate['gender'];
    onGender: (value: Candidate['gender']) => void;
    photo?: File | null;
    existingPhoto?: string | null;
    onPhoto: (value?: File) => void;
    disabled: boolean;
    id: string;
}
export const ResumeFields: FC<ResumeFieldsProps> = ({
    id,
    gender,
    onGender,
    photo,
    existingPhoto,
    onPhoto,
    disabled,
}) => {
    const [error, setError] = useState<string>();

    return (
        <div className={styles.fields}>
            <SelectField
                id={id}
                label="Пол кандидата"
                disabled={disabled}
                value={gender ?? 'unknown'}
                options={[
                    { value: 'unknown', label: 'Не указан' },
                    { value: 'male', label: 'Мужской' },
                    { value: 'female', label: 'Женский' },
                ]}
                onChange={(value) =>
                    onGender(
                        value === 'male' || value === 'female' ? value : null,
                    )
                }
            />
            <label className={styles.labelField}>
                Фото кандидата
                <span className={styles.pick} aria-hidden="true">
                    {photo || (photo !== null && existingPhoto)
                        ? 'Заменить фото'
                        : 'Выбрать фото'}
                </span>
                <input
                    className={styles.inputField}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={disabled}
                    onChange={(event) => {
                        const file = event.target.files?.[0];
                        event.target.value = '';
                        if (file) {
                            const message = photoError(file);
                            setError(message);
                            if (message) {
                                onPhoto();
                            } else {
                                onPhoto(file);
                            }
                        }
                    }}
                />
            </label>
            <small className={styles.smallField}>
                JPEG, PNG или WebP до 50 МБ
            </small>
            {error && <span role="alert">{error}</span>}
            {photo === undefined && existingPhoto && (
                <img
                    src={existingPhoto}
                    className={styles.imgField}
                    alt="Текущее фото кандидата"
                />
            )}
            {photo && (
                <div>
                    <img
                        className={styles.imgField}
                        ref={(image) => {
                            if (image) {
                                const url = URL.createObjectURL(photo);
                                image.src = url;
                                return () => URL.revokeObjectURL(url);
                            }
                        }}
                        alt="Предпросмотр фото"
                    />
                    <button
                        className={styles.buttonField}
                        type="button"
                        disabled={disabled}
                        onClick={() => {
                            onPhoto();
                            setError(undefined);
                        }}
                    >
                        Отменить выбор
                    </button>
                </div>
            )}
        </div>
    );
};
