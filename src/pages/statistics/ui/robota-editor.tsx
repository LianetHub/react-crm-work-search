import { useState, type FC } from 'react';
import { Dialog } from '@/shared/ui/dialog';
import { TextField } from '@/shared/ui/text-field';
import {
    useRobotaDetail,
    type RobotaModel,
    type RobotaAccount,
} from '../model/use-robota-accounts';
import { ParserState } from './parser-state';
import styles from './parsers.module.scss';

interface RobotaEditorProps {
    model: RobotaModel;
    id?: number;
}

export const RobotaEditor: FC<RobotaEditorProps> = ({ model, id }) => {
    if (id === undefined) {
        return <AccountForm model={model} />;
    }
    return <AccountDetail id={id} model={model} />;
};

const AccountDetail: FC<Required<RobotaEditorProps>> = ({ id, model }) => {
    const query = useRobotaDetail(id);
    if (query.data && !query.updating) {
        return <AccountForm model={model} account={query.data} />;
    }
    return (
        <Dialog
            title="Аккаунт Robota.ua"
            confirmLabel="Изменить"
            confirmDisabled
            cancelLabel="Закрыть"
            onClose={model.close}
            onConfirm={model.close}
        >
            <ParserState {...query} loading={query.updating} />
        </Dialog>
    );
};

interface AccountFormProps {
    model: RobotaModel;
    account?: RobotaAccount;
}

const AccountForm: FC<AccountFormProps> = ({ model, account }) => {
    const [username, setUsername] = useState(account?.username ?? '');
    const [password, setPassword] = useState('');
    const { pending, fields } = model.list;
    const disabled =
        !username.trim() ||
        (!password && (!account || username.trim() === account.username));

    return (
        <Dialog
            title={
                account
                    ? 'Изменить аккаунт Robota.ua'
                    : 'Добавить аккаунт Robota.ua'
            }
            text={
                account
                    ? 'Оставьте пароль пустым, чтобы сохранить текущий. Изменения сбросят дату авторизации.'
                    : 'Парсер проверит пароль при первой авторизации.'
            }
            confirmLabel={account ? 'Сохранить' : 'Создать'}
            confirmVariant="primary"
            cancelLabel="Отмена"
            confirmDisabled={disabled}
            actionsDisabled={pending}
            confirmPending={pending}
            onConfirm={() => void model.save({ username, password }, account)}
            onClose={model.close}
        >
            <div className={styles.form}>
                <TextField
                    id="robota-username"
                    label="Логин"
                    value={username}
                    required
                    disabled={pending}
                    error={fields.username}
                    onChange={setUsername}
                    autoComplete="off"
                />
                <TextField
                    id="robota-password"
                    label={account ? 'Новый пароль' : 'Пароль'}
                    type="password"
                    value={password}
                    required={!account}
                    disabled={pending}
                    error={fields.password}
                    onChange={setPassword}
                    autoComplete="new-password"
                />
            </div>
        </Dialog>
    );
};
