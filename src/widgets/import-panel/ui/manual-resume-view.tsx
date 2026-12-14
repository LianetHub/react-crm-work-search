import { SearchCityField } from '@/features/candidates';
import { Text, Title } from '@/shared/ui/typography';
import type { FC } from 'react';
import { Segmented } from '@/shared/ui/segmented';
import { TextField } from '@/shared/ui/text-field';
import { CommentField } from '@/shared/ui/comment-field';
import { Button } from '@/shared/ui/button';
import { ManualPhoneField } from './manual-phone-field';
import type { ManualResumeViewProps } from '../model/manual-resume-types';
import styles from './manual-resume.module.scss';
import { fields } from '../model/manual-resume-fields';

export const ManualResumeView: FC<ManualResumeViewProps> = ({
    source,
    values,
    errors,
    pending,
    canOpen,
    onSource,
    onField,
    onSubmit,
    onOpen,
}) => (
    <section
        className={`crm-element crm-section ${styles.page}`}
        data-manual-resume
    >
        <form
            className={`crm-element crm-form ${styles.form}`}
            noValidate
            onSubmit={(event) => {
                event.preventDefault();
                onSubmit();
            }}
        >
            <Title
                as="h2"
                className={`crm-element crm-section-title ${styles.title}`}
            >
                Данные кандидата
            </Title>
            <Text as="p" className={`crm-element crm-text ${styles.hint}`}>
                Поля со звёздочкой обязательны. Резюме сразу появится в
                клиентской базе.
            </Text>
            <fieldset
                className={`crm-element ${styles.source}`}
                disabled={pending}
            >
                <legend className={`crm-element crm-label ${styles.legend}`}>
                    Источник{' '}
                    <span
                        className={`crm-element ${styles.required}`}
                        aria-hidden="true"
                    >
                        *
                    </span>
                </legend>
                <Segmented
                    label="Источник резюме"
                    value={source}
                    options={[
                        { value: 'work', label: 'Work.ua' },
                        { value: 'robotaua', label: 'Robota.ua' },
                    ]}
                    onChange={(value) => {
                        if (value === 'work' || value === 'robotaua') {
                            onSource(value);
                        }
                    }}
                />
                {errors.source && (
                    <Text
                        as="p"
                        className={`crm-element crm-text ${styles.error}`}
                        role="alert"
                    >
                        {errors.source}
                    </Text>
                )}
            </fieldset>
            <SearchCityField
                id="manual-search-city"
                required
                source={source}
                value={Number(values.searchCityId)}
                error={errors.searchCityId}
                disabled={pending}
                onChange={(id) => onField('searchCityId', String(id))}
            />
            <div className={`crm-element crm-layout ${styles.fields}`}>
                {fields.map((field) => {
                    const Field =
                        field.key === 'phone' ? ManualPhoneField : TextField;

                    return (
                        <Field
                            key={field.key}
                            id={`manual-${field.key}`}
                            label={field.label}
                            required={field.required}
                            hint={field.hint}
                            min={field.numeric ? 0 : undefined}
                            max={field.numeric ? 2147483647 : undefined}
                            step={field.numeric ? 1 : undefined}
                            value={values[field.key]}
                            onChange={(value) => onField(field.key, value)}
                            type={field.type}
                            inputMode={field.numeric ? 'numeric' : undefined}
                            placeholder={field.placeholder}
                            error={errors[field.key]}
                            disabled={pending}
                        />
                    );
                })}
            </div>
            {(
                [
                    { key: 'experience', label: 'Опыт работы' },
                    { key: 'education', label: 'Образование' },
                ] as const
            ).map((field) => (
                <div
                    className={`crm-element crm-layout ${styles.multiline}`}
                    key={field.key}
                >
                    <CommentField
                        id={`manual-${field.key}`}
                        label={field.label}
                        value={values[field.key]}
                        onChange={(value) => onField(field.key, value)}
                        disabled={pending}
                    />
                    {errors[field.key] && (
                        <Text
                            as="p"
                            className={`crm-element crm-text ${styles.error}`}
                            role="alert"
                        >
                            {errors[field.key]}
                        </Text>
                    )}
                </div>
            ))}
            <div className={`crm-element crm-layout ${styles.actions}`}>
                <Button type="submit" variant="primary" pending={pending}>
                    Добавить резюме
                </Button>
                {canOpen && (
                    <Button
                        variant="secondary"
                        disabled={pending}
                        onClick={onOpen}
                    >
                        Открыть добавленное резюме
                    </Button>
                )}
            </div>
        </form>
    </section>
);
