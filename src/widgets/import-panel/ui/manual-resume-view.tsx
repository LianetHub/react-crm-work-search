import type { FC } from 'react';
import { PageHeader } from '@/shared/ui/page-header';
import { Segmented } from '@/shared/ui/segmented';
import { TextField } from '@/shared/ui/text-field';
import { CommentField } from '@/shared/ui/comment-field';
import { Button } from '@/shared/ui/button';
import type {
  ManualResumeField,
  ManualResumeViewProps,
} from '../model/manual-resume-types';
import styles from './manual-resume.module.scss';

const fields: {
  key: ManualResumeField;
  label: string;
  type?: 'tel';
  numeric?: boolean;
  placeholder?: string;
}[] = [
  { key: 'fullName', label: 'ФИО *', placeholder: 'Фамилия, имя и отчество' },
  { key: 'jobTitle', label: 'Должность *', placeholder: 'Например, менеджер' },
  {
    key: 'phone',
    label: 'Телефон *',
    type: 'tel',
    placeholder: '+380 __ ___ __ __',
  },
  { key: 'age', label: 'Возраст', numeric: true },
  { key: 'city', label: 'Город проживания' },
  { key: 'workLocations', label: 'Желаемые места работы' },
];

export const ManualResumeView: FC<ManualResumeViewProps> = ({
  modeControl,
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
    <PageHeader
      title="Добавить резюме"
      subtitle="Заполните данные кандидата вручную"
    />
    {modeControl}
    <form
      className={`crm-element crm-form ${styles.form}`}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <h2 className={`crm-element crm-section-title ${styles.title}`}>
        Данные кандидата
      </h2>
      <p className={`crm-element crm-text ${styles.hint}`}>
        Поля со звёздочкой обязательны. Резюме сразу появится в клиентской базе.
      </p>
      <fieldset className={`crm-element ${styles.source}`} disabled={pending}>
        <legend className={`crm-element crm-label ${styles.legend}`}>
          Источник *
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
          <p className={`crm-element crm-text ${styles.error}`} role="alert">
            {errors.source}
          </p>
        )}
      </fieldset>
      <div className={`crm-element crm-layout ${styles.fields}`}>
        {fields.map((field) => (
          <TextField
            key={field.key}
            id={`manual-${field.key}`}
            label={field.label}
            value={values[field.key]}
            onChange={(value) => onField(field.key, value)}
            type={field.type}
            inputMode={field.numeric ? 'numeric' : undefined}
            placeholder={field.placeholder}
            error={errors[field.key]}
            disabled={pending}
          />
        ))}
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
            <p className={`crm-element crm-text ${styles.error}`} role="alert">
              {errors[field.key]}
            </p>
          )}
        </div>
      ))}
      <div className={`crm-element crm-layout ${styles.actions}`}>
        <Button type="submit" variant="primary" pending={pending}>
          Добавить резюме
        </Button>
        {canOpen && (
          <Button variant="secondary" disabled={pending} onClick={onOpen}>
            Открыть добавленное резюме
          </Button>
        )}
      </div>
    </form>
  </section>
);
