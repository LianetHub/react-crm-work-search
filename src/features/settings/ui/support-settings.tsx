import { useState, type FC } from 'react';
import { runtime } from '@/app/runtime';
import { useServiceSession } from '@/app/use-service-session';
import { TextField } from '@/shared/ui/text-field';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { SettingsSkeleton } from './settings-skeleton';
import { supportAddress, type SupportSettings } from '@/shared/api/settings';
import {
  useSettingsAction,
  useSettingsGuard,
  useSupportContact,
} from '../model/use-settings';
import styles from './settings.module.scss';

const SupportEditor: FC<{
  initial: SupportSettings;
  reload: () => Promise<SupportSettings | undefined>;
}> = ({ initial, reload }) => {
  const [base, setBase] = useState(initial);
  const [name, setName] = useState(initial.contact?.name ?? '');
  const [address, setAddress] = useState(initial.contact?.address ?? '');
  const [confirm, setConfirm] = useState<'clear' | 'reload'>();
  const action = useSettingsAction('support');
  const dirty =
    name !== (base.contact?.name ?? '') ||
    address !== (base.contact?.address ?? '');
  const empty = !name.trim() && !address.trim();
  const invalid = !empty && (!name.trim() || !supportAddress(address));
  const reset = (data = base) => {
    setBase(data);
    setName(data.contact?.name ?? '');
    setAddress(data.contact?.address ?? '');
  };
  async function save(confirmed = false) {
    if (invalid) {
      return false;
    }
    if (empty && base.contact && !confirmed) {
      setConfirm('clear');
      return false;
    }
    return action.run(
      () =>
        runtime.services.settings.saveSupport(
          empty ? null : { name, address },
          base.revision,
        ),
      'Контакт поддержки сохранён',
      reset,
    );
  }
  useSettingsGuard(
    dirty,
    action.busy,
    () => save(true),
    () => reset(),
    empty && Boolean(base.contact),
  );
  return (
    <>
      <section
        className={`crm-element ${styles.panel}`}
        aria-label="Контакт поддержки"
      >
        <h2 className={`crm-element ${styles.title}`}>Контакт поддержки</h2>
        <p className={`crm-element ${styles.text}`}>
          Куда ведут «Помощь» и обращения по подпискам
        </p>
        <TextField
          id="support-name"
          label="Название контакта"
          value={name}
          onChange={setName}
          disabled={action.busy}
        />
        <TextField
          id="support-address"
          label="Адрес"
          value={address}
          onChange={setAddress}
          disabled={action.busy}
          error={
            address && !supportAddress(address)
              ? 'Укажите Telegram, HTTPS-страницу или email'
              : undefined
          }
        />
        <p className={`crm-element ${styles.text}`}>
          Telegram, HTTPS-страница или email
        </p>
        <div className={`crm-element ${styles.actions}`}>
          <Button
            variant="primary"
            disabled={!dirty || invalid}
            pending={action.busy}
            onClick={() => void save()}
          >
            Сохранить
          </Button>
          <Button
            variant="secondary"
            disabled={action.busy || !dirty}
            onClick={() => reset()}
          >
            Сбросить
          </Button>
          {action.failure?.conflict && (
            <Button variant="secondary" onClick={() => setConfirm('reload')}>
              Загрузить актуальные данные
            </Button>
          )}
        </div>
      </section>
      <p className={`crm-element ${styles.notice}`}>
        Общая настройка для всех пользователей приложения.
      </p>
      {confirm && (
        <Dialog
          title={
            confirm === 'clear'
              ? 'Очистить контакт поддержки?'
              : 'Загрузить актуальные настройки?'
          }
          text={
            confirm === 'clear'
              ? 'Обращения в поддержку временно станут недоступны.'
              : 'Текущий черновик будет заменён сохранёнными данными.'
          }
          cancelLabel="Отмена"
          confirmLabel="Подтвердить"
          onClose={() => setConfirm(undefined)}
          onConfirm={() => {
            const kind = confirm;
            setConfirm(undefined);
            if (kind === 'clear') {
              void save(true);
            } else {
              void reload().then((data) => {
                if (data) {
                  reset(data);
                  action.clearFailure();
                }
              });
            }
          }}
        />
      )}
    </>
  );
};
export const SupportSettingsPanel: FC = () => {
  const { profile } = useServiceSession();
  const query = useSupportContact(profile?.id);
  if (query.isPending) {
    return <SettingsSkeleton support />;
  }
  if (query.data?.kind !== 'ok') {
    return (
      <div className={`crm-element ${styles.panel}`}>
        <p className={`crm-element ${styles.text}`}>
          {query.data?.kind === 'unavailable'
            ? query.data.reason
            : 'Не удалось загрузить контакт поддержки'}
        </p>
        <Button variant="secondary" onClick={() => void query.refetch()}>
          Повторить
        </Button>
      </div>
    );
  }
  return (
    <SupportEditor
      initial={query.data.data}
      reload={async () => {
        const result = await query.refetch();
        return !result.isError && result.data?.kind === 'ok'
          ? result.data.data
          : undefined;
      }}
    />
  );
};
