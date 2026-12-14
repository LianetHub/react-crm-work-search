import type { Source } from '@/shared/api/contracts';

export type ManualResumeField =
    | 'fullName'
    | 'jobTitle'
    | 'phone'
    | 'age'
    | 'city'
    | 'searchCityId'
    | 'workLocations'
    | 'experience'
    | 'education';
export type ManualResumeValues = Record<ManualResumeField, string>;
export type ManualResumeErrors = Partial<
    Record<ManualResumeField | 'source', string>
>;

export interface ManualResumeViewProps {
    source: Source;
    values: ManualResumeValues;
    errors: ManualResumeErrors;
    pending: boolean;
    canOpen: boolean;
    onSource: (source: Source) => void;
    onField: (field: ManualResumeField, value: string) => void;
    onSubmit: () => void;
    onOpen: () => void;
}
