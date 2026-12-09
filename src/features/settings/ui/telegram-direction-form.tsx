import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { AUDIT_EVENT_LABELS } from '@/shared/api/activity';
import { telegramDestination } from '@/shared/api/settings';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { Switch } from '@/shared/ui/switch';
import styles from './settings.module.scss';
import type { useTelegramEditor } from '../model/use-telegram-editor';
import { eventGroups } from '../model/telegram-event-groups';

interface TelegramDirectionFormProps {
    model: ReturnType<typeof useTelegramEditor>;
}

export const TelegramDirectionForm: FC<TelegramDirectionFormProps> = ({
    model,
}) => {
    const {
        checkDestination,
        selectAllEvents,
        clearEvents,
        toggleOtherEvents,
        saveDirection,
        data,
        action,
        otherEvents,
        value,
        valid,
        closeEditor,
        change,
        unavailable,
    } = model;
    if (!value) {
        return null;
    }

    return (
        <>
            <section
                className={`crm-element ${styles.panel}`}
                aria-label="Редактор направления"
            >
                <Title as="h2" className={`crm-element ${styles.title}`}>
                    {value.id ? 'Изменить направление' : 'Новое направление'}
                </Title>
                <TextField
                    id="direction-name"
                    label="Название"
                    value={value.name}
                    onChange={(name) => change({ name })}
                    disabled={action.busy}
                />
                <TextField
                    id="direction-destination"
                    label="Канал или группа"
                    placeholder="@channel или -100…"
                    value={value.destination}
                    onChange={(destination) => change({ destination })}
                    disabled={action.busy}
                    error={
                        value.enabled &&
                        value.destination &&
                        !telegramDestination(value.destination)
                            ? 'Укажите @имя канала или числовой Chat ID'
                            : undefined
                    }
                />
                <Text as="p" className={`crm-element ${styles.text}`}>
                    Для публичного канала укажите @имя, для закрытого канала или
                    группы — числовой Chat ID. Бот должен быть добавлен в чат и
                    иметь право отправлять сообщения.
                </Text>
                <div className={`crm-element ${styles.actions}`}>
                    <Switch
                        checked={value.enabled}
                        label="Отправлять события"
                        onChange={(enabled) => change({ enabled })}
                        disabled={action.busy}
                    />
                    <span className={`crm-element ${styles.text}`}>
                        {value.enabled ? 'Включено' : 'Выключено'} · Проверим
                        адрес и права бота при сохранении
                    </span>
                </div>
                {!unavailable && !data.bot && value.enabled && (
                    <Text as="p" className={`crm-element ${styles.error}`}>
                        Сначала подключите бота или сохраните направление
                        выключенным.
                    </Text>
                )}
                <Button
                    variant="secondary"
                    disabled={
                        action.busy || !telegramDestination(value.destination)
                    }
                    onClick={() => checkDestination(value.destination)}
                >
                    Проверить адрес и права
                </Button>
                <div className={`crm-element ${styles.actions}`}>
                    <Button
                        variant="secondary"
                        disabled={action.busy}
                        onClick={selectAllEvents}
                    >
                        Выбрать все
                    </Button>
                    <Button
                        variant="secondary"
                        disabled={action.busy}
                        onClick={clearEvents}
                    >
                        Снять выбор
                    </Button>
                </div>
                {eventGroups
                    .filter(
                        (group) => otherEvents || group.prefix === 'resume.',
                    )
                    .map((group) => (
                        <fieldset
                            className={`crm-element ${styles.events}`}
                            key={group.prefix}
                            disabled={action.busy}
                        >
                            <legend className={`crm-element ${styles.legend}`}>
                                {group.title}
                            </legend>
                            {Object.entries(AUDIT_EVENT_LABELS)
                                .filter(([event]) =>
                                    event.startsWith(group.prefix),
                                )
                                .map(([event, label]) => (
                                    <label
                                        key={event}
                                        className={`crm-element ${styles.event} ${value.events.includes(event) ? styles.eventSelected : ''}`}
                                    >
                                        <input
                                            className={`crm-element ${styles.check}`}
                                            type="checkbox"
                                            checked={value.events.includes(
                                                event,
                                            )}
                                            onChange={(e) =>
                                                change({
                                                    events: e.target.checked
                                                        ? [
                                                              ...value.events,
                                                              event,
                                                          ]
                                                        : value.events.filter(
                                                              (item) =>
                                                                  item !==
                                                                  event,
                                                          ),
                                                })
                                            }
                                        />
                                        {label}
                                    </label>
                                ))}
                        </fieldset>
                    ))}
                <Button variant="secondary" onClick={toggleOtherEvents}>
                    {otherEvents ? 'Скрыть другие события' : 'Другие события'}
                </Button>
                {value.enabled && !value.events.length && (
                    <Text as="p" className={`crm-element ${styles.error}`}>
                        Выберите хотя бы одно событие.
                    </Text>
                )}
                <div className={`crm-element ${styles.actions}`}>
                    <Button
                        variant="primary"
                        disabled={!valid}
                        pending={action.busy}
                        onClick={saveDirection}
                    >
                        Сохранить направление
                    </Button>
                    <Button
                        variant="secondary"
                        disabled={action.busy}
                        onClick={closeEditor}
                    >
                        Отмена
                    </Button>
                </div>
            </section>
            <Text as="p" className={`crm-element ${styles.notice}`}>
                Направление получит только новые события после сохранения.
                Телефоны, личные заметки и секреты в сообщения не включаются.
            </Text>
        </>
    );
};
