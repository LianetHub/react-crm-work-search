import { RESUME_STATUS_CODES, type ResumeStatus } from '@/shared/api/types';

export const RESUME_STATUS_LABELS: Record<ResumeStatus, string> = {
    new: 'Новый',
    no_answer: 'Недозвон',
    callback: 'Перезвон (думает)',
    interview: 'Приглашён на собеседование',
    rejected: 'Отказ',
    blacklist: 'Чёрный список',
    wrong_number: 'Неправильный номер',
    not_relevant: 'Неактуально',
};

export function resumeStatusEntries(): { code: ResumeStatus; label: string }[] {
    return RESUME_STATUS_CODES.map((code) => ({
        code,
        label: RESUME_STATUS_LABELS[code],
    }));
}

export function isResumeStatus(value: string): value is ResumeStatus {
    for (const code of RESUME_STATUS_CODES) {
        if (code === value) {
            return true;
        }
    }

    return false;
}
