import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { eventLabel } from '@/shared/api/activity';
import { DELIVERY_LABELS } from '@/shared/api/settings';
import { Button } from '@/shared/ui/button';
import styles from './settings.module.scss';
import type { useTelegramEditor } from '../model/use-telegram-editor';
import { TelegramDeliveryPanel } from './telegram-delivery-panel';

interface TelegramDirectionsProps {
    model: ReturnType<typeof useTelegramEditor>;
}

export const TelegramDirections: FC<TelegramDirectionsProps> = ({ model }) => {
    const {
        openToken,
        disconnectBot,
        addDirection,
        toggleDirection,
        editDirection,
        testDirection,
        removeDirection,
        data,
        action,
        getBotTitle,
    } = model;

    return (
        <>
            <section className={`crm-element ${styles.panel}`}>
                <Title as="h2" className={`crm-element ${styles.title}`}>
                    {getBotTitle()}
                </Title>
                {data.bot && (
                    <Text
                        as="p"
                        className={`crm-element ${styles.text} ${styles.success}`}
                    >
                        @{data.bot.username}
                    </Text>
                )}
                <div className={`crm-element ${styles.actions}`}>
                    <Button
                        variant={data.bot ? 'secondary' : 'primary'}
                        disabled={action.busy}
                        onClick={openToken}
                    >
                        {data.bot ? 'Заменить токен' : 'Подключить бота'}
                    </Button>
                    {data.bot && (
                        <Button
                            variant="dangerSoft"
                            disabled={action.busy}
                            onClick={disconnectBot}
                        >
                            Отключить бота
                        </Button>
                    )}
                </div>
            </section>
            <div className={`crm-element ${styles.actions}`}>
                <Title as="h2" className={`crm-element ${styles.title}`}>
                    Направления отправки
                </Title>
                <Button
                    variant="primary"
                    disabled={action.busy}
                    onClick={addDirection}
                >
                    Добавить направление
                </Button>
            </div>
            {!data.directions.length && (
                <Text as="p" className={`crm-element ${styles.notice}`}>
                    Добавьте канал или группу и выберите события для отправки.
                </Text>
            )}
            {data.directions.map((direction) => (
                <section
                    key={direction.id}
                    className={`crm-element ${styles.panel}`}
                    aria-label={direction.name}
                >
                    <Title as="h3" className={`crm-element ${styles.title}`}>
                        {direction.name}
                    </Title>
                    <div className={`crm-element ${styles.actions}`}>
                        <span
                            className={`crm-element ${styles.text} ${direction.enabled ? styles.success : ''}`}
                        >
                            {direction.enabled ? 'Включено' : 'Выключено'}
                        </span>
                        <Button
                            variant="secondary"
                            disabled={action.busy}
                            onClick={() => toggleDirection(direction)}
                        >
                            {direction.enabled ? 'Отключить' : 'Включить'}
                        </Button>
                    </div>
                    <Text as="p" className={`crm-element ${styles.text}`}>
                        {direction.destination}
                    </Text>
                    <Text as="p" className={`crm-element ${styles.text}`}>
                        {direction.events.map(eventLabel).join(', ') ||
                            'События не выбраны'}
                    </Text>
                    <Text as="p" className={`crm-element ${styles.text}`}>
                        {DELIVERY_LABELS[direction.delivery]}
                        {direction.checkedAt
                            ? ` · Проверено: ${new Date(direction.checkedAt).toLocaleString('ru-RU', { timeZone: 'Europe/Kyiv' })}`
                            : ''}
                        {direction.lastTestAt
                            ? ` · Последний тест: ${new Date(direction.lastTestAt).toLocaleString('ru-RU', { timeZone: 'Europe/Kyiv' })}`
                            : ''}
                    </Text>
                    <div className={`crm-element ${styles.actions}`}>
                        <Button
                            variant="secondary"
                            disabled={action.busy}
                            onClick={() => editDirection(direction)}
                        >
                            Изменить
                        </Button>
                        <Button
                            variant="secondary"
                            disabled={action.busy || !data.bot}
                            onClick={() => testDirection(direction)}
                        >
                            Отправить тест
                        </Button>
                        <Button
                            variant="dangerSoft"
                            disabled={action.busy}
                            onClick={() => removeDirection(direction)}
                        >
                            Удалить
                        </Button>
                    </div>
                </section>
            ))}
            <TelegramDeliveryPanel />
        </>
    );
};
