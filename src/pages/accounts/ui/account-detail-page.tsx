import { useLocation } from 'react-router-dom';
import type { FC } from 'react';
import { PageHeader } from '@/shared/ui/page-header';
import { Button, ButtonLink } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { SelectField } from '@/shared/ui/select-field';
import { Text, Title } from '@/shared/ui/typography';
import { SkeletonBar } from '@/shared/ui/skeleton';
import { accountsTableStyles as styles } from '@/widgets/accounts-table/styles';
import { useAccountDetail } from '../model/use-account-detail';

export const AccountDetailPage: FC<{ id: number }> = ({ id }) => {
    const model = useAccountDetail(id);
    const back = useLocation().state?.returnTo;
    const { value, account, pending, canEdit, errors } = model;
    return (
        <section className={styles.page}>
            <PageHeader title="Аккаунт" subtitle={`ID ${id}`} />
            <div>
                <ButtonLink
                    variant="secondary"
                    to={
                        typeof back === 'string' &&
                        back.startsWith('/admin/accounts?')
                            ? back
                            : '/admin/accounts'
                    }
                >
                    К аккаунтам
                </ButtonLink>
            </div>
            {model.query.isPending && <SkeletonBar width="100%" height={180} />}
            {!model.query.isPending && !account && (
                <>
                    <Text>Не удалось загрузить аккаунт.</Text>
                    <Button
                        variant="primary"
                        onClick={() => void model.query.refetch()}
                    >
                        Повторить загрузку
                    </Button>
                </>
            )}
            {account && (
                <div className={styles.columns}>
                    <form
                        className={styles.form}
                        onSubmit={(event) => {
                            event.preventDefault();
                            void model.save('profile');
                        }}
                    >
                        <Title as="h2">Данные аккаунта</Title>
                        <TextField
                            id="edit-username"
                            label="Логин"
                            required
                            value={value.username}
                            onChange={(username) => model.change({ username })}
                            readOnly={!canEdit}
                            disabled={Boolean(pending)}
                            error={errors.username}
                        />
                        <TextField
                            id="edit-telegram"
                            label="Telegram"
                            placeholder="@username"
                            value={value.telegram}
                            onChange={(telegram) => model.change({ telegram })}
                            readOnly={!canEdit}
                            disabled={Boolean(pending)}
                            error={errors.telegram}
                        />
                        <SelectField
                            id="edit-role"
                            label="Доступ сотрудника"
                            value={value.role}
                            disabled={!canEdit || Boolean(pending)}
                            options={[
                                { value: 'client', label: 'Пользователь' },
                                { value: 'admin', label: 'Администратор' },
                            ]}
                            onChange={(role) =>
                                model.change({
                                    role: role === 'admin' ? 'admin' : 'client',
                                })
                            }
                            error={errors.is_staff}
                        />
                        <Text>
                            Изменяется только доступ сотрудника. Права
                            суперпользователя сохраняются.
                        </Text>
                        {canEdit && (
                            <Button
                                variant="primary"
                                type="submit"
                                pending={pending === 'profile'}
                                disabled={Boolean(pending)}
                            >
                                Сохранить
                            </Button>
                        )}
                        <Title as="h2">Действующие подписки</Title>
                        {account.subscriptions?.length ? (
                            account.subscriptions.map((subscription) => (
                                <Text
                                    key={subscription.id}
                                    className={
                                        subscription.state === 'expiring'
                                            ? styles.expiring
                                            : undefined
                                    }
                                >
                                    {subscription.source === 'work'
                                        ? 'Work.ua'
                                        : 'Robota.ua'}
                                    :{' '}
                                    {subscription.endsAt
                                        ? new Date(
                                              subscription.endsAt,
                                          ).toLocaleDateString('ru-RU', {
                                              timeZone: 'Europe/Kyiv',
                                          })
                                        : '—'}
                                </Text>
                            ))
                        ) : (
                            <Text>Нет действующих подписок</Text>
                        )}
                    </form>
                    {canEdit && (
                        <form
                            className={styles.form}
                            onSubmit={(event) => {
                                event.preventDefault();
                                void model.save('password');
                            }}
                        >
                            <Title as="h2">Смена пароля</Title>
                            <TextField
                                id="edit-password"
                                label="Новый пароль"
                                type="password"
                                autoComplete="new-password"
                                required
                                value={model.password}
                                onChange={model.setPassword}
                                disabled={Boolean(pending)}
                                error={errors.password}
                            />
                            <Text>
                                Уже открытые сеансы останутся активными.
                            </Text>
                            <Button
                                variant="primary"
                                type="submit"
                                pending={pending === 'password'}
                                disabled={Boolean(pending)}
                            >
                                Изменить пароль
                            </Button>
                        </form>
                    )}
                </div>
            )}
        </section>
    );
};
