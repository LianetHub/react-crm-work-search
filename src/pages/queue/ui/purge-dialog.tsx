import type { FC } from 'react';
import { Dialog } from '@/shared/ui/dialog';
import { sourceLabel } from '@/features/queue';
import { usePurge } from '../model/use-purge';
import styles from './purge-dialog.module.scss';
export const PurgeDialog: FC<{ onClose: () => void }> = ({ onClose }) => {
    const p = usePurge(onClose);
    return (
        <Dialog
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
                        {(['work', 'robotaua'] as const).map((source) => (
                            <label className={styles.labelField} key={source}>
                                <input
                                    className={styles.inputField}
                                    type="checkbox"
                                    checked={p.sources.includes(source)}
                                    onChange={() => p.toggle(source)}
                                />{' '}
                                {sourceLabel(source)}
                            </label>
                        ))}
                        <label className={styles.labelField}>
                            Дата начала (Киев)
                            <input
                                className={styles.inputField}
                                type="date"
                                disabled={p.allTime}
                                max={p.today}
                                value={p.date}
                                onChange={(event) =>
                                    p.setDate(event.target.value)
                                }
                            />
                        </label>
                        <label className={styles.labelField}>
                            <input
                                className={styles.inputField}
                                type="checkbox"
                                checked={p.allTime}
                                onChange={(event) =>
                                    p.setAllTime(event.target.checked)
                                }
                            />{' '}
                            За всё время
                        </label>
                    </>
                )}
            </div>
        </Dialog>
    );
};
