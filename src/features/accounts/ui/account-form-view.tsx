import { useSlidingIndicator } from '@/shared/ui/sliding-indicator';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { UserPlus } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { Badge } from '@/shared/ui/badge';
import { Dialog } from '@/shared/ui/dialog';
import { ToastNotice } from '@/shared/ui/toasts';
import type { Account, AccountInput } from '@/shared/api/contracts';
import { accountsTableStyles as styles } from '@/widgets/accounts-table/styles';

export type AccountFormState =
  | 'new'
  | 'invalid'
  | 'creating'
  | 'error'
  | 'success';
export interface AccountFormViewProps {
  state: AccountFormState;
  draft: AccountInput;
  created?: Account;
  errors?: Record<string, string>;
  message?: string;
  confirmAdmin?: boolean;
  onChange: (patch: Partial<AccountInput>) => void;
  onSubmit: () => void;
  onCancel: () => void;
  onAnother: () => void;
  onConfirm: () => void;
  onCloseConfirm: () => void;
}
export function AdminAccountConfirmation({
  draft,
  busy,
  onConfirm,
  onClose,
}: {
  draft: AccountInput;
  busy?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog
      backdrop
      panelClassName={styles.adminDialog}
      title="Создать аккаунт администратора?"
      text={`${draft.displayName.trim()} получит доступ к обработке резюме, настройкам автовыгрузки и журналу действий.`}
      cancelLabel="Проверить данные"
      confirmLabel="Создать администратора"
      confirmIcon={<UserPlus className="crm-element crm-icon" size={20} />}
      onConfirm={onConfirm}
      onClose={onClose}
      actionsDisabled={busy}
    >
      <span
        className={`crm-element crm-content ${styles.dialogSign}`}
        aria-hidden="true"
      >
        <UserPlus className="crm-element crm-icon" size={28} />
      </span>
      <div className={`crm-element crm-layout ${styles.dialogIdentity}`}>
        <strong className="crm-element crm-emphasis">
          Логин: {draft.username.trim()}
        </strong>
        <span className="crm-element crm-content">Роль: администратор</span>
      </div>
      <p className="crm-element crm-text">
        Для работы только с кандидатами выберите роль «Пользователь».
      </p>
    </Dialog>
  );
}
export function AccountFormView({
  state,
  draft,
  created,
  errors = {},
  message,
  confirmAdmin,
  onChange,
  onSubmit,
  onCancel,
  onAnother,
  onConfirm,
  onCloseConfirm,
}: AccountFormViewProps) {
  const narrow = useNarrowViewport();
  const roleIndicator = useSlidingIndicator(draft.role);
  const success = state === 'success',
    busy = state === 'creating',
    admin = draft.role === 'admin';
  const notice = busy
    ? ['Создаём аккаунт', 'Не отправляйте форму повторно']
    : state === 'error'
      ? [
          'Аккаунт не создан',
          message ?? 'Данные формы сохранены. Повторите попытку.',
        ]
      : success
        ? [
            'Аккаунт создан',
            `${created?.displayName ?? draft.displayName}${created?.id != null ? ', ID ' + created.id : ''}. Данные доступны в списке аккаунтов.`,
          ]
        : undefined;
  return (
    <section className={`crm-element crm-section ${styles.page}`} data-accounts>
      <header className={`crm-element crm-header ${styles.heading}`}>
        <h1 className="crm-element crm-title">
          {success ? 'Аккаунт создан' : 'Создание аккаунта'}
        </h1>
        <p className="crm-element crm-text">Аккаунты / Новый аккаунт</p>
      </header>
      <div
        className={`crm-element crm-layout ${styles.columns} ${state === 'invalid' ? styles.invalid : ''}`}
      >
        <form
          className={`crm-element crm-form ${styles.form} ${success ? styles.created : ''}`}
          noValidate
          aria-busy={busy || undefined}
          onSubmit={(event) => {
            event.preventDefault();
            if (!busy && !success) {
              onSubmit();
            }
          }}
        >
          <h2 className="crm-element crm-section-title">
            Данные нового аккаунта
          </h2>
          <div className={`crm-element crm-layout ${styles.roleGroup}`}>
            <p
              className={`crm-element crm-text ${styles.roleLabel}`}
              id="account-role-label"
            >
              Роль
            </p>
            <div
              ref={roleIndicator.ref}
              className={`crm-element crm-layout ${styles.roles}`}
              role="group"
              aria-labelledby="account-role-label"
            >
              {roleIndicator.indicator}
              {(['client', 'admin'] as const).map((role) => (
                <button
                  className="crm-element crm-action crm-control"
                  key={role}
                  type="button"
                  aria-pressed={draft.role === role}
                  disabled={busy || success}
                  onClick={() => onChange({ role })}
                >
                  <span className="crm-element crm-content">
                    {role === 'client' ? 'Пользователь' : 'Администратор'}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className={`crm-element crm-layout ${styles.identityRow}`}>
            <TextField
              id="account-display-name"
              label="Имя"
              value={draft.displayName}
              placeholder="Введите имя"
              error={errors.displayName}
              invalid={Boolean(errors.displayName)}
              disabled={busy}
              readOnly={success}
              autoComplete="off"
              onChange={(displayName) => onChange({ displayName })}
            />
            <div className={`crm-element crm-layout ${styles.assignedId}`}>
              <span className="crm-element crm-content">ID аккаунта</span>
              <div className="crm-element crm-layout">
                <strong className="crm-element crm-emphasis">
                  {success ? created?.id : 'Назначается автоматически'}
                </strong>
                <small className="crm-element crm-metadata">
                  {success ? 'Присвоен системой' : 'После создания аккаунта'}
                </small>
              </div>
            </div>
          </div>
          <TextField
            id="account-username"
            label="Логин"
            value={draft.username}
            placeholder="Введите индивидуальный логин"
            error={errors.username}
            invalid={Boolean(errors.username)}
            disabled={busy}
            readOnly={success}
            autoComplete="off"
            onChange={(username) => onChange({ username })}
          />
          <TextField
            id="account-password"
            label="Пароль"
            type={success ? 'text' : 'password'}
            value={success ? 'Скрыт после создания' : draft.password}
            placeholder="Задайте пароль"
            error={errors.password}
            invalid={Boolean(errors.password)}
            disabled={busy}
            readOnly={success}
            autoComplete="new-password"
            onChange={(password) => onChange({ password })}
          />
          {(state !== 'invalid' || narrow) && (
            <p className={`crm-element crm-text ${styles.helper}`}>
              {state === 'invalid' && narrow
                ? (errors.username ?? Object.values(errors)[0])
                : success
                  ? 'Аккаунт создан. Для нового аккаунта нажмите «Создать ещё».'
                  : 'Запишите пароль перед созданием. После сохранения он будет недоступен для просмотра.'}
            </p>
          )}
          <div className={`crm-element crm-layout ${styles.formActions}`}>
            <Button
              variant="primary"
              type={success ? 'button' : 'submit'}
              pending={busy}
              pendingLabel={narrow ? 'Создаём…' : undefined}
              aria-busy={busy || undefined}
              disabled={busy}
              icon={<UserPlus className="crm-element crm-icon" size={20} />}
              onClick={success ? onCancel : undefined}
            >
              {busy && narrow
                ? 'Создаём…'
                : success
                  ? 'К списку аккаунтов'
                  : state === 'error'
                    ? 'Повторить создание'
                    : 'Создать аккаунт'}
            </Button>
            <Button
              variant="secondary"
              disabled={busy}
              onClick={success ? onAnother : onCancel}
            >
              {success ? 'Создать ещё' : 'Отмена'}
            </Button>
          </div>
        </form>
        <aside className={`crm-element crm-aside ${styles.permissions}`}>
          <h2 className="crm-element crm-section-title">
            Права и идентификация
          </h2>
          <Badge
            variant="tag"
            tone="accent"
            label={`Роль: ${admin ? 'администратор' : 'пользователь'}`}
          />
          <h2 className="crm-element crm-section-title">
            {admin
              ? 'Доступ к административной панели'
              : 'Доступ к клиентской CRM'}
          </h2>
          <p className="crm-element crm-text">
            {admin
              ? 'Обработка базы, настройка автовыгрузки и история действий.'
              : 'Работа с доступными резюме, личными статусами и комментариями.'}
          </p>
          <hr className="crm-element crm-divider" />
          <h3 className="crm-element crm-subheading">Подписки на источники</h3>
          <p className="crm-element crm-text">
            {admin
              ? 'Административные действия записываются с личным ID сотрудника.'
              : 'Создание аккаунта само по себе не открывает доступ к источникам.'}
          </p>
          <div className={`crm-element crm-layout ${styles.personal}`}>
            <strong className="crm-element crm-emphasis">
              Без общих аккаунтов
            </strong>
            <p className="crm-element crm-text">
              Для каждого сотрудника создавайте отдельный логин.
            </p>
          </div>
        </aside>
      </div>
      {notice && (
        <ToastNotice
          title={notice[0]}
          text={notice[1]}
          key={state}
          tone={state === 'error' ? 'danger' : success ? 'success' : 'warning'}
        />
      )}
      {confirmAdmin && (
        <AdminAccountConfirmation
          draft={draft}
          busy={busy}
          onConfirm={onConfirm}
          onClose={onCloseConfirm}
        />
      )}
    </section>
  );
}
