import { RESUME_STATUS_CODES, type ResumeStatus } from '@/shared/api/types';

export const RESUME_STATUS_LABELS: Record<ResumeStatus, string> = {
    new: 'Новый',
    viewed: 'Просмотрен',
    no_answer: 'Недозвон',
    callback: 'Перезвон',
    call: 'Созвон',
    considering: 'Думает',
    waiting: 'Ожидание',
    interview: 'Интервью',
    no_show: 'Неявка',
    rescheduled: 'Перенос',
    polygraph: 'Полиграф',
    screening: 'Проверка',
    approved: 'Одобрен',
    reserve: 'Резерв',
    offer: 'Оффер',
    hired: 'Принят',
    internship: 'Стажировка',
    working: 'Работает',
    rejected: 'Отклонён',
    declined: 'Отказался',
    dismissed: 'Уволен',
    archived: 'Архив',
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
