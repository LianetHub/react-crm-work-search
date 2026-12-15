import { Text, Title } from '@/shared/ui/typography';
import { useSlidingIndicator } from '@/shared/ui/sliding-indicator';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { UserPlusIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { Badge } from '@/shared/ui/badge';
import { Dialog } from '@/shared/ui/dialog';
import { ToastNotice } from '@/shared/ui/toasts';
import type { AccountInput } from '@/shared/api/contracts';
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
    errors?: Record<string, string>;
    message?: string;
    confirmAdmin?: boolean;
    onChange: (patch: Partial<AccountInput>) => void;
    onSubmit: () => void;
    onCancel: () => void;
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
            title={
                draft.superuser
                    ? 'Создать администратора с полным доступом?'
                    : 'Создать аккаунт администратора?'
            }
            text={`${draft.displayName.trim()} получит доступ к обработке резюме, настройкам регионов и журналу действий.`}
            cancelLabel="Проверить данные"
            confirmLabel="Создать администратора"
            confirmIcon={
                <UserPlusIcon className="crm-element crm-icon" size={20} />
            }
            onConfirm={onConfirm}
            onClose={onClose}
            actionsDisabled={busy}
        >
            <span
                className={`crm-element crm-content ${styles.dialogSign}`}
                aria-hidden="true"
            >
                <UserPlusIcon className="crm-element crm-icon" size={28} />
            </span>
            <div className={`crm-element crm-layout ${styles.dialogIdentity}`}>
                <Text as="strong" className="crm-element crm-emphasis">
                    Логин: {draft.username.trim()}
                </Text>
                <span className="crm-element crm-content">
                    Роль:{' '}
                    {draft.superuser
                        ? 'администратор с полным доступом к аккаунтам'
                        : 'администратор без доступа к аккаунтам'}
                </span>
            </div>
            <Text as="p" className="crm-element crm-text">
                Для работы только с кандидатами выберите роль «Пользователь».
            </Text>
        </Dialog>
    );
}
export function AccountFormView({
    state,
    draft,
    errors = {},
    message,
    confirmAdmin,
    onChange,
    onSubmit,
    onCancel,
    onConfirm,
    onCloseConfirm,
}: AccountFormViewProps) {
    const narrow = useNarrowViewport();
    const roleIndicator = useSlidingIndicator(draft.role);
    const success = state === 'success';
    const busy = state === 'creating';
    const admin = draft.role === 'admin';

    function getNotice() {
        if (state === 'error') {
            return {
                title: 'Аккаунт не создан',
                text: message ?? 'Данные формы сохранены. Повторите попытку.',
            };
        }
        if (success) {
            return { title: 'Аккаунт создан', text: undefined };
        }

        return undefined;
    }

    const notice = getNotice();

    return (
        <section
            className={`crm-element crm-section ${styles.page}`}
            data-accounts
        >
            <header className={`crm-element crm-header ${styles.heading}`}>
                <Title as="h1" className="crm-element crm-title">
                    Создание аккаунта
                </Title>
                <Text as="p" className="crm-element crm-text">
                    Аккаунты / Новый аккаунт
                </Text>
            </header>
            <div
                className={`crm-element crm-layout ${styles.columns} ${state === 'invalid' ? styles.invalid : ''}`}
            >
                <form
                    className={`crm-element crm-form ${styles.form}`}
                    noValidate
                    aria-busy={busy || undefined}
                    onSubmit={(event) => {
                        event.preventDefault();
                        if (!busy) {
                            onSubmit();
                        }
                    }}
                >
                    <Title as="h2" className="crm-element crm-section-title">
                        Данные нового аккаунта
                    </Title>
                    <div
                        className={`crm-element crm-layout ${styles.roleGroup}`}
                    >
                        <Text
                            as="p"
                            className={`crm-element crm-text ${styles.roleLabel}`}
                            id="account-role-label"
                        >
                            Роль
                        </Text>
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
                                    disabled={busy}
                                    onClick={() =>
                                        onChange({ role, superuser: false })
                                    }
                                >
                                    <span className="crm-element crm-content">
                                        {role === 'client'
                                            ? 'Пользователь'
                                            : 'Администратор'}
                                    </span>
                                </button>
                            ))}
                        </div>
                        {admin && (
                            <label>
                                <input
                                    type="checkbox"
                                    checked={draft.superuser === true}
                                    disabled={busy}
                                    onChange={(event) =>
                                        onChange({
                                            superuser: event.target.checked,
                                        })
                                    }
                                />{' '}
                                Полный доступ, включая управление аккаунтами
                            </label>
                        )}
                    </div>
                    <div
                        className={`crm-element crm-layout ${styles.identityRow}`}
                    >
                        <TextField
                            id="account-display-name"
                            label="Имя"
                            value={draft.displayName}
                            placeholder="Введите имя"
                            error={errors.displayName}
                            invalid={Boolean(errors.displayName)}
                            disabled={busy}
                            autoComplete="off"
                            onChange={(displayName) =>
                                onChange({ displayName })
                            }
                        />
                        <div
                            className={`crm-element crm-layout ${styles.assignedId}`}
                        >
                            <span className="crm-element crm-content">
                                ID аккаунта
                            </span>
                            <div className="crm-element crm-layout">
                                <Text
                                    as="strong"
                                    className="crm-element crm-emphasis"
                                >
                                    Назначается автоматически
                                </Text>
                                <Text
                                    as="small"
                                    className="crm-element crm-metadata"
                                >
                                    После создания аккаунта
                                </Text>
                            </div>
                        </div>
                    </div>
                    <TextField
                        id="account-telegram"
                        label="Telegram"
                        placeholder="@username"
                        value={draft.telegram ?? ''}
                        onChange={(telegram) => onChange({ telegram })}
                        disabled={busy}
                        autoComplete="off"
                        error={errors.telegram}
                    />
                    <TextField
                        id="account-username"
                        label="Логин"
                        value={draft.username}
                        placeholder="Введите индивидуальный логин"
                        error={errors.username}
                        invalid={Boolean(errors.username)}
                        disabled={busy}
                        autoComplete="off"
                        onChange={(username) => onChange({ username })}
                    />
                    <TextField
                        id="account-password"
                        label="Пароль"
                        type="password"
                        value={draft.password}
                        placeholder="Задайте пароль"
                        error={errors.password}
                        invalid={Boolean(errors.password)}
                        disabled={busy}
                        autoComplete="new-password"
                        onChange={(password) => onChange({ password })}
                    />
                    {(state !== 'invalid' || narrow) && (
                        <Text
                            as="p"
                            className={`crm-element crm-text ${styles.helper}`}
                        >
                            {state === 'invalid' && narrow
                                ? (errors.username ?? Object.values(errors)[0])
                                : 'Запишите пароль перед созданием. После сохранения он будет недоступен для просмотра.'}
                        </Text>
                    )}
                    <div
                        className={`crm-element crm-layout ${styles.formActions}`}
                    >
                        <Button
                            variant="primary"
                            type="submit"
                            pending={busy}
                            aria-busy={busy || undefined}
                            disabled={busy}
                            icon={
                                <UserPlusIcon
                                    className="crm-element crm-icon"
                                    size={20}
                                />
                            }
                        >
                            Создать аккаунт
                        </Button>
                        <Button
                            variant="secondary"
                            disabled={busy}
                            onClick={onCancel}
                        >
                            Отмена
                        </Button>
                    </div>
                </form>
                <aside
                    className={`crm-element crm-aside ${styles.permissions}`}
                >
                    <Title as="h2" className="crm-element crm-section-title">
                        Права и идентификация
                    </Title>
                    <Badge
                        variant="tag"
                        tone="accent"
                        label={`Роль: ${admin ? 'администратор' : 'пользователь'}`}
                    />
                    <Title as="h2" className="crm-element crm-section-title">
                        {admin
                            ? 'Доступ к административной панели'
                            : 'Доступ к клиентской CRM'}
                    </Title>
                    <Text as="p" className="crm-element crm-text">
                        {admin
                            ? 'Обработка резюме, настройка регионов, статистика и история действий.'
                            : 'Работа с доступными резюме, личными статусами и комментариями.'}
                    </Text>
                    <hr className="crm-element crm-divider" />
                    <Title as="h3" className="crm-element crm-subheading">
                        Подписки на источники
                    </Title>
                    <Text as="p" className="crm-element crm-text">
                        {admin
                            ? 'Административные действия записываются с личным ID сотрудника.'
                            : 'Создание аккаунта само по себе не открывает доступ к источникам.'}
                    </Text>
                    <div
                        className={`crm-element crm-layout ${styles.personal}`}
                    >
                        <Text as="strong" className="crm-element crm-emphasis">
                            Без общих аккаунтов
                        </Text>
                        <Text as="p" className="crm-element crm-text">
                            Для каждого сотрудника создавайте отдельный логин.
                        </Text>
                    </div>
                </aside>
            </div>
            {notice && (
                <ToastNotice
                    title={notice.title}
                    text={notice.text}
                    key={state}
                    tone={state === 'error' ? 'danger' : 'success'}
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
