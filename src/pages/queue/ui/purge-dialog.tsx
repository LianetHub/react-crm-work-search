import { useRef, useState, type FC } from 'react';
import {
    CalendarBlankIcon,
    CaretRightIcon,
    CheckIcon,
} from '@phosphor-icons/react';
import { Calendar } from '@/shared/ui/calendar';
import { Dialog } from '@/shared/ui/dialog';
import { sourceLabel } from '@/features/queue';
import { usePurge } from '../model/use-purge';
import styles from './purge-dialog.module.scss';

interface PurgeOptionProps {
    label: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

const PurgeOption: FC<PurgeOptionProps> = ({ label, checked, onChange }) => (
    <label className={`crm-element ${styles.option}`}>
        <span className={styles.box}>
            <input
                className={`crm-element crm-input ${styles.checkbox}`}
                type="checkbox"
                checked={checked}
                onChange={(event) => onChange(event.target.checked)}
            />
            {checked && (
                <CheckIcon
                    size={16}
                    weight="bold"
                    className={styles.tick}
                    aria-hidden="true"
                />
            )}
        </span>
        {label}
    </label>
);

export const PurgeDialog: FC<{ onClose: () => void }> = ({ onClose }) => {
    const p = usePurge(onClose);
    const dateButton = useRef<HTMLButtonElement>(null);
    const [picking, setPicking] = useState(false);
    const [draft, setDraft] = useState<string | null>(null);
    const [error, setError] = useState<string>();

    if (picking) {
        const back = () => {
            setPicking(false);
            requestAnimationFrame(() => dateButton.current?.focus());
        };
        return (
            <Dialog
                title="Дата начала (Киев)"
                panelClassName={`${styles.panel} ${styles.datePanel}`}
                cancelLabel="Назад"
                confirmLabel="Применить"
                confirmDisabled={!draft || Boolean(error)}
                onClose={back}
                onCancel={back}
                onConfirm={() => {
                    if (draft && !error) {
                        p.setDate(draft);
                        back();
                    }
                }}
            >
                <Calendar
                    mode="day"
                    today={p.today}
                    maxDate={p.today}
                    value={draft}
                    onChange={setDraft}
                    onInputError={setError}
                    onClose={back}
                    autoFocus
                />
                {error && (
                    <p className={styles.error} role="alert">
                        {error}
                    </p>
                )}
            </Dialog>
        );
    }

    return (
        <Dialog
            panelClassName={styles.panel}
            title={
                p.confirm ? 'Удалить неодобренные резюме?' : 'Очистка выгрузки'
            }
            text="Будут удалены неодобренные резюме из всех городов, включая корзину. Одобренные резюме сохранятся."
            confirmLabel={p.confirm ? 'Удалить навсегда' : 'Проверить условия'}
            confirmVariant={p.confirm ? 'danger' : 'primary'}
            cancelLabel={p.confirm ? 'Назад' : 'Отмена'}
            onClose={onClose}
            onCancel={p.confirm ? p.back : onClose}
            onConfirm={() => void p.submit()}
            actionsDisabled={p.busy}
            confirmPending={p.busy}
            confirmDisabled={!p.valid}
        >
            <div className={styles.fields}>
                {p.confirm ? (
                    <>
                        <strong>{p.summary}</strong>Отменить удаление нельзя.
                        Количество удалённых резюме станет известно после
                        очистки.
                    </>
                ) : (
                    <>
                        <div role="group" aria-labelledby="purge-sources">
                            <span id="purge-sources" className={styles.label}>
                                Источники
                            </span>
                            <div className={styles.sources}>
                                {(['work', 'robotaua'] as const).map(
                                    (source) => (
                                        <PurgeOption
                                            key={source}
                                            label={sourceLabel(source)}
                                            checked={p.sources.includes(source)}
                                            onChange={() => p.toggle(source)}
                                        />
                                    ),
                                )}
                            </div>
                        </div>
                        <div>
                            <div className={styles.period}>
                                <span id="purge-date" className={styles.label}>
                                    Дата начала (Киев)
                                </span>
                                <PurgeOption
                                    label="За всё время"
                                    checked={p.allTime}
                                    onChange={p.setAllTime}
                                />
                            </div>
                            <button
                                type="button"
                                className={`crm-element crm-action ${styles.date}`}
                                ref={dateButton}
                                aria-labelledby="purge-date purge-value"
                                aria-haspopup="dialog"
                                disabled={p.allTime}
                                onClick={() => {
                                    setDraft(p.date || null);
                                    setError(undefined);
                                    setPicking(true);
                                }}
                            >
                                <CalendarBlankIcon
                                    size={20}
                                    aria-hidden="true"
                                />
                                <span id="purge-value">
                                    {p.allTime
                                        ? 'Без ограничения по дате'
                                        : p.dateLabel || 'Выберите дату'}
                                </span>
                                <CaretRightIcon size={16} aria-hidden="true" />
                            </button>
                        </div>
                    </>
                )}
            </div>
        </Dialog>
    );
};
