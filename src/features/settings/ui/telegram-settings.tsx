import { Text, Title } from '@/shared/ui/typography';
import { useState, type FC } from 'react';
import { ArrowClockwiseIcon } from '@phosphor-icons/react';
import { runtime } from '@/app/runtime';
import { useNavigationGuard } from '@/app/hooks';
import { AUDIT_EVENT_LABELS, eventLabel } from '@/shared/api/activity';
import {
  DELIVERY_LABELS,
  telegramDestination,
  type DirectionInput,
  type TelegramSettings,
} from '@/shared/api/settings';
import { Button, ButtonLink } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { Switch } from '@/shared/ui/switch';
import { Dialog } from '@/shared/ui/dialog';
import { SettingsSkeleton } from './settings-skeleton';
import {
  useSettingsAction,
  useSettingsGuard,
  useTelegramDelivery,
  useTelegramSettings,
} from '../model/use-settings';
import styles from './settings.module.scss';

const eventGroups = [
  { title: 'Обработка резюме', prefix: 'resume.' },
  { title: 'Автовыгрузка', prefix: 'city.' },
  { title: 'Аккаунты', prefix: 'account.' },
  { title: 'Настройки приложения', prefix: 'settings.' },
];

export const TelegramDeliveryPanel: FC<{
  link?: boolean;
  compact?: boolean;
}> = ({ link = false, compact = false }) => {
  const query = useTelegramDelivery();
  const action = useSettingsAction('telegram');
  const data = query.data?.kind === 'ok' ? query.data.data : undefined;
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
        {query.isPending
          ? 'Проверяем доставку…'
          : data
            ? DELIVERY_LABELS[data.state]
            : 'Статус доставки неизвестен'}
      </Text>
      {data && (
        <Text as="p" className={`crm-element ${styles.text}`}>
          Включено направлений: {data.enabled}. С ошибкой: {data.failed}.
          Проверено:{' '}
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
          onClick={() =>
            void action.run(
              () => runtime.services.settings.delivery(),
              'Статус доставки обновлён',
            )
          }
        >
          Проверить доставку
        </Button>
        {link && (
          <ButtonLink variant="secondary" to="/admin/settings/telegram">
            Настроить Telegram
          </ButtonLink>
        )}
      </div>
      <Text as="p" className={`crm-element ${styles.text}`}>
        {'Полный журнал сохраняется в CRM независимо от доставки.'}
      </Text>
    </section>
  );
};

const TelegramEditor: FC<{
  initial: TelegramSettings;
  unavailable?: boolean;
  reload: () => Promise<TelegramSettings | undefined>;
}> = ({ initial, unavailable = false, reload }) => {
  const data = initial;
  const action = useSettingsAction('telegram');
  const guard = useNavigationGuard();
  const [editor, setEditor] = useState<{
    value: DirectionInput;
    original: DirectionInput;
    revision: number;
  }>();
  const [tokenOpen, setTokenOpen] = useState(false);
  const [token, setToken] = useState('');
  const [tokenRevision, setTokenRevision] = useState(data.revision);
  const [otherEvents, setOtherEvents] = useState(false);
  const [confirmation, setConfirmation] = useState<{
    title: string;
    text: string;
    run: () => void;
  }>();
  const dirty = Boolean(
    token ||
    (editor &&
      JSON.stringify(editor.value) !== JSON.stringify(editor.original)),
  );
  const discard = () => {
    setEditor(undefined);
    setToken('');
    setTokenOpen(false);
  };
  const value = editor?.value;
  const valid =
    value &&
    value.name.trim() &&
    value.destination.trim() &&
    (!value.enabled ||
      (telegramDestination(value.destination) &&
        value.events.length &&
        (unavailable || data.bot)));
  async function save() {
    if (tokenOpen) {
      if (!token.trim()) {
        return false;
      }
      const submitted = token;
      setToken('');
      return action.run(
        () => runtime.services.settings.connectBot(submitted, tokenRevision),
        'Бот подключён',
        () => setTokenOpen(false),
      );
    }
    if (!editor || !valid) {
      return false;
    }
    return action.run(
      () =>
        runtime.services.settings.saveDirection(editor.value, editor.revision),
      'Направление сохранено',
      () => setEditor(undefined),
    );
  }
  const cancellation = Boolean(
    editor?.original.id &&
    (editor.original.destination !== value?.destination ||
      (editor.original.enabled && !value?.enabled)),
  );
  useSettingsGuard(
    dirty,
    action.busy,
    save,
    discard,
    cancellation || (tokenOpen && Boolean(data.bot)),
  );
  const closeEditor = () => guard.request(discard);
  const edit = (value: DirectionInput) => {
    setEditor({
      value,
      original: structuredClone(value),
      revision: data.revision,
    });
    setOtherEvents(
      Boolean(value.events.some((event) => !event.startsWith('resume.'))),
    );
    action.clearFailure();
  };
  const change = (patch: Partial<DirectionInput>) =>
    setEditor((current) =>
      current ? { ...current, value: { ...current.value, ...patch } } : current,
    );
  const cancelText =
    'Ожидающие отправки и повторы будут отменены. Уже начатый запрос может завершиться. Журнал CRM сохранится.';
  const conflictReload = () =>
    setConfirmation({
      title: 'Загрузить актуальные настройки?',
      text: 'Текущий черновик будет заменён сохранёнными данными.',
      run: () => {
        void reload().then((fresh) => {
          if (!fresh) {
            return;
          }
          if (editor?.value.id) {
            const found = fresh.directions.find(
              (d) => d.id === editor.value.id,
            );
            if (found) {
              setEditor({
                value: found,
                original: structuredClone(found),
                revision: fresh.revision,
              });
            } else {
              discard();
            }
          } else if (editor) {
            setEditor({
              value: editor.original,
              original: editor.original,
              revision: fresh.revision,
            });
          } else {
            discard();
          }
          action.clearFailure();
        });
      },
    });
  return (
    <div className={`crm-element ${styles.stack}`}>
      {tokenOpen ? (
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
              onClick={() => {
                if (data.bot) {
                  setConfirmation({
                    title: 'Заменить токен бота?',
                    text: cancelText,
                    run: () => void save(),
                  });
                } else {
                  void save();
                }
              }}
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
      ) : editor && value ? (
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
              группы — числовой Chat ID. Бот должен быть добавлен в чат и иметь
              право отправлять сообщения.
            </Text>
            <div className={`crm-element ${styles.actions}`}>
              <Switch
                checked={value.enabled}
                label="Отправлять события"
                onChange={(enabled) => change({ enabled })}
                disabled={action.busy}
              />
              <span className={`crm-element ${styles.text}`}>
                {value.enabled ? 'Включено' : 'Выключено'} · Проверим адрес и
                права бота при сохранении
              </span>
            </div>
            {!unavailable && !data.bot && value.enabled && (
              <Text as="p" className={`crm-element ${styles.error}`}>
                Сначала подключите бота или сохраните направление выключенным.
              </Text>
            )}
            <Button
              variant="secondary"
              disabled={action.busy || !telegramDestination(value.destination)}
              onClick={() =>
                void action.run(
                  () =>
                    runtime.services.settings.checkDirection(value.destination),
                  'Адрес и права проверены',
                )
              }
            >
              Проверить адрес и права
            </Button>
            <div className={`crm-element ${styles.actions}`}>
              <Button
                variant="secondary"
                disabled={action.busy}
                onClick={() => {
                  change({ events: Object.keys(AUDIT_EVENT_LABELS) });
                  setOtherEvents(true);
                }}
              >
                Выбрать все
              </Button>
              <Button
                variant="secondary"
                disabled={action.busy}
                onClick={() => change({ events: [] })}
              >
                Снять выбор
              </Button>
            </div>
            {eventGroups
              .filter((group) => otherEvents || group.prefix === 'resume.')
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
                    .filter(([event]) => event.startsWith(group.prefix))
                    .map(([event, label]) => (
                      <label
                        key={event}
                        className={`crm-element ${styles.event} ${value.events.includes(event) ? styles.eventSelected : ''}`}
                      >
                        <input
                          className={`crm-element ${styles.check}`}
                          type="checkbox"
                          checked={value.events.includes(event)}
                          onChange={(e) =>
                            change({
                              events: e.target.checked
                                ? [...value.events, event]
                                : value.events.filter((item) => item !== event),
                            })
                          }
                        />
                        {label}
                      </label>
                    ))}
                </fieldset>
              ))}
            <Button
              variant="secondary"
              onClick={() => setOtherEvents(!otherEvents)}
            >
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
                onClick={() => {
                  if (cancellation) {
                    setConfirmation({
                      title: 'Изменить направление?',
                      text: cancelText,
                      run: () => void save(),
                    });
                  } else {
                    void save();
                  }
                }}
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
            Направление получит только новые события после сохранения. Телефоны,
            личные заметки и секреты в сообщения не включаются.
          </Text>
        </>
      ) : (
        <>
          <section className={`crm-element ${styles.panel}`}>
            <Title as="h2" className={`crm-element ${styles.title}`}>
              {unavailable
                ? 'Подключение бота'
                : data.bot
                  ? 'Бот подключён'
                  : 'Бот не подключён'}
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
                onClick={() => {
                  setTokenOpen(true);
                  setTokenRevision(data.revision);
                  action.clearFailure();
                }}
              >
                {data.bot ? 'Заменить токен' : 'Подключить бота'}
              </Button>
              {data.bot && (
                <Button
                  variant="dangerSoft"
                  disabled={action.busy}
                  onClick={() =>
                    setConfirmation({
                      title: 'Отключить бота?',
                      text: cancelText,
                      run: () =>
                        void action.run(
                          () =>
                            runtime.services.settings.disconnectBot(
                              data.revision,
                            ),
                          'Бот отключён',
                        ),
                    })
                  }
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
              onClick={() =>
                edit({ name: '', destination: '', enabled: false, events: [] })
              }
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
                  onClick={() => {
                    const toggle = () =>
                      void action.run(
                        () =>
                          runtime.services.settings.saveDirection(
                            { ...direction, enabled: !direction.enabled },
                            data.revision,
                          ),
                        direction.enabled
                          ? 'Направление отключено'
                          : 'Направление включено',
                      );
                    if (direction.enabled) {
                      setConfirmation({
                        title: 'Отключить направление?',
                        text: cancelText,
                        run: toggle,
                      });
                    } else {
                      toggle();
                    }
                  }}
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
                  onClick={() => edit(direction)}
                >
                  Изменить
                </Button>
                <Button
                  variant="secondary"
                  disabled={action.busy || !data.bot}
                  onClick={() =>
                    void action.run(
                      () =>
                        runtime.services.settings.testDirection(direction.id),
                      'Тестовое сообщение отправлено',
                    )
                  }
                >
                  Отправить тест
                </Button>
                <Button
                  variant="dangerSoft"
                  disabled={action.busy}
                  onClick={() =>
                    setConfirmation({
                      title: 'Удалить направление?',
                      text: cancelText,
                      run: () =>
                        void action.run(
                          () =>
                            runtime.services.settings.removeDirection(
                              direction.id,
                              data.revision,
                            ),
                          'Направление удалено',
                        ),
                    })
                  }
                >
                  Удалить
                </Button>
              </div>
            </section>
          ))}
          <TelegramDeliveryPanel />
        </>
      )}
      {action.failure?.conflict && (
        <Button
          variant="secondary"
          disabled={action.busy}
          onClick={conflictReload}
        >
          Загрузить актуальные данные
        </Button>
      )}
      {confirmation && (
        <Dialog
          title={confirmation.title}
          text={confirmation.text}
          cancelLabel="Отмена"
          confirmLabel="Подтвердить"
          onClose={() => setConfirmation(undefined)}
          onConfirm={() => {
            const execute = confirmation.run;
            setConfirmation(undefined);
            execute();
          }}
        />
      )}
    </div>
  );
};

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
        <Button variant="secondary" onClick={() => void query.refetch()}>
          Повторить
        </Button>
      </section>
    );
  }
  return (
    <>
      {query.isError && (
        <Text as="p" className={`crm-element ${styles.error}`} role="alert">
          Не удалось обновить настройки. Показаны ранее загруженные данные;
          черновик сохранён.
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
