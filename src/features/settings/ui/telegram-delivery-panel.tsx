import { Text, Title } from '@/shared/ui/typography';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { Button, ButtonLink } from '@/shared/ui/button';
import styles from './settings.module.scss';
import { useTelegramDeliveryPanel } from '../model/use-telegram-delivery-panel';

export function TelegramDeliveryPanel({
    link = false,
    compact = false,
}: {
    link?: boolean;
    compact?: boolean;
}) {
    const { query, action, data, getDeliveryLabel, refresh } =
        useTelegramDeliveryPanel();

    return (
        <section
            className={`crm-element ${compact ? styles.stack : styles.panel}`}
            aria-label="Доставка Telegram"
        >
            {!compact && (
                <Title as="h2" className={`crm-element ${styles.title}`}>
                    Дублирование журнала в Telegram
                </Title>
            )}
            <Text as="p" className={`crm-element ${styles.text}`}>
                {getDeliveryLabel()}
            </Text>
            {data && (
                <Text as="p" className={`crm-element ${styles.text}`}>
                    Включено направлений: {data.enabled}. С ошибкой:{' '}
                    {data.failed}. Проверено:{' '}
                    {new Date(data.checkedAt).toLocaleString('ru-RU', {
                        timeZone: 'Europe/Kyiv',
                    })}
                </Text>
            )}
            <div className={`crm-element ${styles.actions}`}>
                <Button
                    variant="primary"
                    icon={
                        <ArrowClockwiseIcon
                            className="crm-element crm-icon"
                            data-refresh-icon
                            size={20}
                        />
                    }
                    disabled={query.isFetching}
                    pending={action.busy}
                    onClick={refresh}
                >
                    Проверить доставку
                </Button>
                {link && (
                    <ButtonLink
                        variant="secondary"
                        to="/admin/settings/telegram"
                    >
                        Настроить Telegram
                    </ButtonLink>
                )}
            </div>
            <Text as="p" className={`crm-element ${styles.text}`}>
                {'Полный журнал сохраняется в CRM независимо от доставки.'}
            </Text>
        </section>
    );
}
