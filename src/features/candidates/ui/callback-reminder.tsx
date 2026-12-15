import { Link } from 'react-router-dom';
import { Text } from '@/shared/ui/typography';
import { useState, type FC, type MouseEvent } from 'react';
import { BellIcon, XIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import {
    CALLBACK_REMINDER_PRESETS,
    formatCallbackReminderChip,
    resolveCallbackReminderDue,
    type CallbackReminderPresetId,
    type CallbackReminderSelection,
} from '../model/callback-reminder';
import { CallbackReminderDialog } from './callback-reminder-dialog';
import styles from './callback-reminder.module.scss';

export interface CallbackReminderProps {
    open: boolean;
    pending?: boolean;
    disabled?: boolean;
    scheduledLabel?: string;
    loadError?: string;
    onRetry?: () => void;
    className?: string;
    onOpen: () => void;
    onClose: () => void;
    onSchedule: (dueAt: string | null) => void;
}

export const CallbackReminder: FC<CallbackReminderProps> = ({
    open,
    pending = false,
    disabled = false,
    scheduledLabel,
    loadError,
    onRetry,
    className,
    onOpen,
    onClose,
    onSchedule,
}) => {
    const [selection, setSelection] = useState<CallbackReminderSelection>({
        kind: 'preset',
        id: '15m',
    });
    const [customDueAt, setCustomDueAt] = useState<string>();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [error, setError] = useState<string>();
    const [action, setAction] = useState<'schedule' | 'cancel'>('schedule');

    function openPanel() {
        setAction('schedule');
        setSelection({ kind: 'preset', id: '15m' });
        setCustomDueAt(undefined);
        setError(undefined);
        setDialogOpen(false);
        onOpen();
    }

    function selectPreset(id: CallbackReminderPresetId) {
        setSelection({ kind: 'preset', id });
        setError(undefined);
    }

    function selectCustom(dueAt: string) {
        setCustomDueAt(dueAt);
        setSelection({ kind: 'custom', dueAt });
        setError(undefined);
    }

    function applyCustom(dueAt: string) {
        selectCustom(dueAt);
        setDialogOpen(false);
    }

    function clearCustom(event: MouseEvent<HTMLButtonElement>) {
        event.stopPropagation();
        setCustomDueAt(undefined);
        setError(undefined);

        if (selection.kind === 'custom') {
            setSelection({ kind: 'preset', id: '15m' });
        }
    }

    function scheduleSelected() {
        const due = resolveCallbackReminderDue(selection);

        if (!due) {
            setError('Выберите время напоминания');

            return;
        }

        if (due.getTime() <= Date.now()) {
            setError('Выберите время в будущем');

            return;
        }

        setError(undefined);
        setAction('schedule');
        onSchedule(due.toISOString());
    }

    const customSelected = selection.kind === 'custom';
    const customLabel = customDueAt
        ? formatCallbackReminderChip(customDueAt)
        : undefined;

    if (loadError) {
        return (
            <div className={className} role="status">
                <Text>{loadError}</Text>
                <Button variant="secondary" onClick={onRetry} pending={pending}>
                    Повторить загрузку напоминания
                </Button>
            </div>
        );
    }

    return (
        <div
            className={`crm-element crm-layout ${styles.reminder}${className ? ` ${className}` : ''}`}
        >
            <Button
                className={styles.trigger}
                variant="secondary"
                size="control"
                icon={
                    <BellIcon
                        className="crm-element crm-icon"
                        size={20}
                        weight="fill"
                    />
                }
                pending={pending && !open && action !== 'cancel'}
                disabled={disabled || pending}
                onClick={open ? onClose : openPanel}
                aria-expanded={open}
            >
                {open
                    ? 'Скрыть время'
                    : (scheduledLabel ?? 'Напомнить о перезвоне')}
            </Button>

            {scheduledLabel && (
                <Button
                    variant="secondary"
                    disabled={disabled || pending}
                    pending={pending && action === 'cancel'}
                    onClick={() => {
                        setAction('cancel');
                        onSchedule(null);
                    }}
                >
                    Отменить напоминание
                </Button>
            )}
            {scheduledLabel && (
                <Link
                    className={`crm-element crm-link ${styles.scheduleLink}`}
                    to="/app/notifications?view=upcoming"
                >
                    Все предстоящие перезвоны
                </Link>
            )}
            {open ? (
                <div
                    className={`crm-element crm-layout ${styles.presets}`}
                    role="group"
                    aria-label="Когда напомнить о перезвоне"
                >
                    <Text
                        as="p"
                        className={`crm-element crm-text ${styles.hint}`}
                    >
                        Выберите дату и время звонка. Напомним за 5 минут.
                    </Text>
                    <div className={`crm-element crm-layout ${styles.options}`}>
                        {CALLBACK_REMINDER_PRESETS.map((preset) => {
                            const selected =
                                selection.kind === 'preset' &&
                                selection.id === preset.id;

                            return (
                                <button
                                    key={preset.id}
                                    type="button"
                                    className={`crm-element crm-action crm-control ${styles.chip} ${selected ? styles['chip--selected'] : ''}`}
                                    aria-pressed={selected}
                                    disabled={disabled || pending}
                                    onClick={() => {
                                        selectPreset(preset.id);
                                    }}
                                >
                                    {preset.label}
                                </button>
                            );
                        })}
                        {customDueAt && customLabel ? (
                            <div
                                className={`crm-element crm-layout ${styles.customChip} ${customSelected ? styles['customChip--selected'] : ''}`}
                            >
                                <button
                                    type="button"
                                    className={`crm-element crm-action crm-control ${styles.customChipSelect}`}
                                    aria-pressed={customSelected}
                                    disabled={disabled || pending}
                                    onClick={() => {
                                        selectCustom(customDueAt);
                                    }}
                                >
                                    {customLabel}
                                </button>
                                {!pending && (
                                    <button
                                        type="button"
                                        className={`crm-element crm-action crm-control ${styles.customChipClear}`}
                                        aria-label="Удалить своё время"
                                        disabled={disabled || pending}
                                        onClick={clearCustom}
                                    >
                                        <XIcon
                                            className="crm-element crm-icon"
                                            size={16}
                                            weight="bold"
                                            aria-hidden="true"
                                        />
                                    </button>
                                )}
                            </div>
                        ) : (
                            <Button
                                className={styles.customAction}
                                variant="secondary"
                                size="compact"
                                disabled={disabled || pending}
                                onClick={() => {
                                    setDialogOpen(true);
                                }}
                            >
                                Выбрать своё время
                            </Button>
                        )}
                    </div>
                    {error ? (
                        <Text
                            as="p"
                            className={`crm-element crm-text ${styles.error}`}
                        >
                            {error}
                        </Text>
                    ) : null}
                    <Button
                        className={styles.schedule}
                        variant="primary"
                        size="compact"
                        disabled={disabled || pending}
                        pending={pending && action === 'schedule'}
                        onClick={scheduleSelected}
                    >
                        Поставить напоминание
                    </Button>
                </div>
            ) : null}

            {dialogOpen ? (
                <CallbackReminderDialog
                    initialDueAt={customDueAt}
                    onClose={() => {
                        setDialogOpen(false);
                    }}
                    onConfirm={applyCustom}
                />
            ) : null}
        </div>
    );
};
