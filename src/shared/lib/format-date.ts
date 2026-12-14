import { kyivDate } from './statistics-period';
import type { Candidate } from '../api/contracts';
const dayForms = new Intl.PluralRules('ru-RU');
type ResumeDates = Pick<Candidate, 'visibleAt' | 'createdAt'>;

export function resumeStamp(
    candidate: ResumeDates & Pick<Candidate, 'id'>,
    now = Date.now(),
): string {
    return '№ ' + candidate.id + ' от ' + resumeDateLabel(candidate, now);
}
export function resumeDateLabel(
    candidate: ResumeDates,
    now = Date.now(),
): string {
    const date = kyivDate(candidate.visibleAt ?? candidate.createdAt);
    const days = (Date.parse(kyivDate(now)) - Date.parse(date)) / 86400000;
    const unit = {
        one: 'день',
        few: 'дня',
        many: 'дней',
        other: 'дней',
        zero: 'дней',
        two: 'дня',
    }[dayForms.select(days)];
    const label = date.split('-').reverse().join('.');
    if (days < 0) {
        return label;
    }
    return label + (days === 0 ? ' (сегодня)' : ` (${days} ${unit} назад)`);
}
const SHORT_DATE_TIME_FORMAT = new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'short',
});

/** Форматирует ISO-строку даты в короткий формат ru-RU: «дд.мм.гг, чч:мм» */
export function formatShortDateTime(date: string): string {
    return SHORT_DATE_TIME_FORMAT.format(new Date(date));
}
