const SHORT_DATE_TIME_FORMAT = new Intl.DateTimeFormat('ru-RU', {
    dateStyle: 'short',
    timeStyle: 'short',
});

/** Форматирует ISO-строку даты в короткий формат ru-RU: «дд.мм.гг, чч:мм» */
export function formatShortDateTime(date: string): string {
    return SHORT_DATE_TIME_FORMAT.format(new Date(date));
}
