import type { ManualResumeField } from '../model/manual-resume-types';

export const fields: {
    key: ManualResumeField;
    label: string;
    type?: 'tel' | 'number';
    required?: boolean;
    hint?: string;
    numeric?: boolean;
    placeholder?: string;
}[] = [
    {
        key: 'fullName',
        label: 'ФИО',
        required: true,
        placeholder: 'Фамилия, имя и отчество',
    },
    {
        key: 'jobTitle',
        label: 'Должность',
        required: true,
        placeholder: 'Например, менеджер',
    },
    {
        key: 'phone',
        label: 'Телефон',
        required: true,
        type: 'tel',
        placeholder: '+380 __ ___ __ __',
    },
    { key: 'age', label: 'Возраст', type: 'number', numeric: true },
    { key: 'city', label: 'Город проживания' },
    {
        key: 'workLocations',
        label: 'Желаемые места работы',
        hint: 'Города или районы, где кандидат готов работать. Например: Киев, Бровары. Можно указать несколько через запятую.',
    },
];
