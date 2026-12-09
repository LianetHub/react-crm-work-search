import { Text, Title } from '@/shared/ui/typography';
import { type FC } from 'react';
import { Button } from '@/shared/ui/button';
import { SettingsSkeleton } from './settings-skeleton';
import { useTelegramSettings } from '../model/use-settings';
import styles from './settings.module.scss';
import { TelegramEditor } from './telegram-editor';

export { TelegramDeliveryPanel } from './telegram-delivery-panel';

export const TelegramSettingsPanel: FC = () => {
    const query = useTelegramSettings();
    if (query.isPending) {
        return <SettingsSkeleton />;
    }
    const unavailable = query.data?.kind === 'unavailable';
    if (query.data?.kind !== 'ok' && !unavailable) {
        return (
            <section className={`crm-element ${styles.panel}`}>
                <Title as="h2" className={`crm-element ${styles.title}`}>
                    Telegram
                </Title>
                <Text as="p" className={`crm-element ${styles.text}`}>
                    Не удалось загрузить настройки Telegram
                </Text>
                <Button
                    variant="secondary"
                    onClick={() => void query.refetch()}
                >
                    Повторить
                </Button>
            </section>
        );
    }

    return (
        <>
            {query.isError && (
                <Text
                    as="p"
                    className={`crm-element ${styles.error}`}
                    role="alert"
                >
                    Не удалось обновить настройки. Показаны ранее загруженные
                    данные; черновик сохранён.
                </Text>
            )}
            <TelegramEditor
                // Empty form only: never cached or treated as a successful API response.
                initial={
                    query.data?.kind === 'ok'
                        ? query.data.data
                        : { revision: 0, bot: null, directions: [] }
                }
                unavailable={unavailable}
                reload={async () => {
                    const result = await query.refetch();

                    return !result.isError && result.data?.kind === 'ok'
                        ? result.data.data
                        : undefined;
                }}
            />
        </>
    );
};
