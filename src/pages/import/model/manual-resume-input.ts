import type { ResumeInput, Source } from '@/shared/api/contracts';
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
  workLocations: '',
  experience: '',
  education: '',
});

/** Request rules from docs/api/api-08-12.html (ResumeCreate). */
export function manualResumeInput(
  values: ManualResumeValues,
  source: Source,
): { input?: ResumeInput; errors: ManualResumeErrors } {
  const errors: ManualResumeErrors = {};
  if (!values.fullName.trim()) {
    errors.fullName = 'Укажите ФИО';
  }
  if (!values.jobTitle.trim()) {
    errors.jobTitle = 'Укажите должность';
  }
  const phone = values.phone.trim();
  if (
    !phone ||
    phone.length > 32 ||
    !/^\+?\(?[0-9][0-9 ().-]*[0-9]\)?$/.test(phone)
  ) {
    errors.phone = 'Укажите корректный номер телефона';
  }
  const ageText = values.age.trim();
  const age = ageText ? Number(ageText) : null;
  if (
    age !== null &&
    (!/^\d+$/.test(ageText) || !Number.isInteger(age) || age > 2147483647)
  ) {
    errors.age = 'Укажите возраст целым неотрицательным числом';
  }
  if (Object.keys(errors).length) {
    return { errors };
  }
  return {
    errors,
    input: {
      source,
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
