import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import styles from './settings.module.scss';
import type { useTelegramEditor } from '../model/use-telegram-editor';

interface TelegramBotFormProps {
    model: ReturnType<typeof useTelegramEditor>;
}

export const TelegramBotForm: FC<TelegramBotFormProps> = ({ model }) => {
    const { connectBot, data, action, token, setToken, closeEditor } = model;

    return (
        <section className={`crm-element ${styles.panel}`}>
            <Title as="h2" className={`crm-element ${styles.title}`}>
                {data.bot ? 'Заменить токен бота' : 'Подключить бота'}
            </Title>
            <TextField
                id="telegram-token"
                label="Новый токен бота"
                placeholder="Введите токен от @BotFather"
                type="password"
                autoComplete="off"
                value={token}
                onChange={setToken}
                disabled={action.busy}
            />
            <Text as="p" className={`crm-element ${styles.text}`}>
                Создайте бота командой /newbot в{' '}
                <a
                    className="crm-element crm-link"
                    href="https://t.me/BotFather"
                    target="_blank"
                    rel="noreferrer"
                >
                    @BotFather
                </a>{' '}
                и вставьте полученный API-токен. Для существующего бота выберите
                /mybots → API Token.
            </Text>
            <Text as="p" className={`crm-element ${styles.text}`}>
                После подключения добавьте направление отправки: @имя публичного
                канала или числовой Chat ID канала либо группы. Добавьте бота в
                выбранный чат: в канале назначьте его администратором с правом
                публикации сообщений, в группе разрешите отправку сообщений.
            </Text>
            <Text as="p" className={`crm-element ${styles.text}`}>
                Затем выберите события для уведомлений и отправьте тестовое
                сообщение. Номер телефона и пароль Telegram не нужны.
            </Text>
            <div className={`crm-element ${styles.actions}`}>
                <Button
                    variant="primary"
                    disabled={!token.trim()}
                    pending={action.busy}
                    onClick={connectBot}
                >
                    Подключить бота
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
    );
};
