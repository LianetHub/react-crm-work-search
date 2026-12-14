import type { ResumeInput, Source } from '@/shared/api/contracts';
import { normalizedPhone } from '@/shared/lib/phone';
import type {
    ManualResumeValues,
    ManualResumeErrors,
} from '@/widgets/import-panel';

export const emptyManualResume = (): ManualResumeValues => ({
    fullName: '',
    jobTitle: '',
    phone: '',
    age: '',
    city: '',
    searchCityId: '',
    workLocations: '',
    experience: '',
    education: '',
});

/** Request rules from docs/api/api-14-12.html (ResumeCreate). */
export function manualResumeInput(
    values: ManualResumeValues,
    source: Source,
): { input?: ResumeInput; errors: ManualResumeErrors } {
    const errors: ManualResumeErrors = {};
    const searchCityId = Number(values.searchCityId);
    if (!Number.isSafeInteger(searchCityId) || searchCityId < 1) {
        errors.searchCityId = 'Выберите город поиска';
    }
    if (!values.fullName.trim()) {
        errors.fullName = 'Укажите ФИО';
    }
    if (!values.jobTitle.trim()) {
        errors.jobTitle = 'Укажите должность';
    }
    const phone = normalizedPhone(values.phone);
    if (!phone) {
        errors.phone = 'Укажите полный номер с кодом страны';
    }
    const ageText = values.age.trim();
    const age = ageText ? Number(ageText) : null;
    if (
        age !== null &&
        (!/^\d+$/.test(ageText) || !Number.isInteger(age) || age > 2147483647)
    ) {
        errors.age = 'Укажите возраст целым неотрицательным числом';
    }
    if (Object.keys(errors).length || !phone) {
        return { errors };
    }

    return {
        errors,
        input: {
            source,
            searchCityId,
            fullName: values.fullName.trim(),
            jobTitle: values.jobTitle.trim(),
            phone,
            age,
            city: values.city.trim() || null,
            workLocations: values.workLocations.trim() || null,
            experience: values.experience.trim() || null,
            education: values.education.trim() || null,
        },
    };
}
