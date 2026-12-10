import { Text } from '@/shared/ui/typography';
import { useState, type FC } from 'react';
import { Calendar, readToday } from '@/shared/ui/calendar';
import { Dialog } from '@/shared/ui/dialog';
import {
    callbackReminderFromDateTime,
    defaultCallbackCustomDate,
    defaultCallbackCustomTime,
    normalizeCallbackTime,
    roundCallbackMinutes,
} from '../model/callback-reminder';
import { CallbackTimePicker } from './callback-time-picker';
import styles from './callback-reminder-dialog.module.scss';

export interface CallbackReminderDialogProps {
    initialDueAt?: string;
    onClose: () => void;
    onConfirm: (dueAt: string) => void;
}

function initialDateTime(initialDueAt?: string): {
    date: string;
    time: string;
} {
    if (initialDueAt) {
        const due = new Date(initialDueAt);
        if (Number.isFinite(due.getTime())) {
            const date = defaultCallbackCustomDate(due);
            const minutes = roundCallbackMinutes(due.getMinutes());
            const time =
                normalizeCallbackTime(due.getHours(), minutes) ??
                defaultCallbackCustomTime(due);

            return { date, time };
        }
    }

    const now = new Date();

    return {
        date: defaultCallbackCustomDate(now),
        time: defaultCallbackCustomTime(now),
    };
}

export const CallbackReminderDialog: FC<CallbackReminderDialogProps> = ({
    initialDueAt,
    onClose,
    onConfirm,
}) => {
    const start = initialDateTime(initialDueAt);
    const [date, setDate] = useState(start.date);
    const [time, setTime] = useState(start.time);
    const [error, setError] = useState<string>();
    const today = readToday();

    function confirm() {
        const due = callbackReminderFromDateTime(date, time);

        if (!due) {
            setError('Укажите дату и время');

            return;
        }

        if (due.getTime() <= Date.now()) {
            setError('Выберите время в будущем');

            return;
        }

        setError(undefined);
        onConfirm(due.toISOString());
    }

    return (
        <Dialog
            title="Своё время перезвона"
            text="Выберите дату и время напоминания."
            backdrop
            mobileLayout="stacked"
            panelClassName={styles.panel}
            cancelLabel="Отмена"
            confirmLabel="Применить"
            onClose={onClose}
            onCancel={onClose}
            onConfirm={confirm}
            confirmDisabled={!date || !time}
        >
            <div className={`crm-element crm-layout ${styles.body}`}>
                <div className={`crm-element crm-layout ${styles.pickers}`}>
                    <div className={`crm-element crm-layout ${styles.date}`}>
                        <Calendar
                            mode="day"
                            value={date}
                            today={today}
                            minDate={today}
                            onChange={(value) => {
                                setDate(value);
                                setError(undefined);
                            }}
                        />
                    </div>
                    <div className={`crm-element crm-layout ${styles.time}`}>
                        <CallbackTimePicker
                            value={time}
                            onChange={(value) => {
                                setTime(value);
                                setError(undefined);
                            }}
                        />
                    </div>
                </div>
                {error ? (
                    <Text
                        as="p"
                        role="alert"
                        className={`crm-element crm-text ${styles.error}`}
                    >
                        {error}
                    </Text>
                ) : null}
            </div>
        </Dialog>
    );
};
