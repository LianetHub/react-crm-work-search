import type { FC } from 'react';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { Pagination } from '@/shared/ui/pagination';
import { Text, Title } from '@/shared/ui/typography';
import { useRobotaAccounts } from '../model/use-robota-accounts';
import { RobotaEditor } from './robota-editor';
import { ParserState } from './parser-state';
import styles from './parsers.module.scss';

export const RobotaAccounts: FC = () => {
    const model = useRobotaAccounts();
    const { editor, list, rows } = model;

    return (
        <section className={`crm-element crm-card ${styles.panel}`}>
            <div className={styles.header}>
                <Title className={styles.title}>Аккаунты Robota.ua</Title>
                <div className={styles.actions}>
                    <Button
                        variant="secondary"
                        size="compact"
                        disabled={list.pending}
                        pending={list.updating}
                        onClick={list.retry}
                    >
                        Обновить
                    </Button>
                    <Button
                        variant="primary"
                        size="compact"
                        onClick={model.create}
                        disabled={!list.data || list.updating}
                    >
                        Добавить аккаунт
                    </Button>
                </div>
            </div>
            <ParserState {...list} />
            {rows?.length === 0 && <Text>Нет аккаунтов</Text>}
            {rows?.map((row) => (
                <article key={row.id} className={styles.row}>
                    <div className={styles.stack}>
                        <Title as="h3" className={styles.name}>
                            {row.username}
                        </Title>
                        <Text className={styles.note}>
                            №{row.id} · {row.authorization}
                        </Text>
                    </div>
                    <div className={styles.actions}>
                        <Button
                            variant="secondary"
                            size="compact"
                            disabled={list.updating}
                            onClick={row.edit}
                        >
                            Изменить
                        </Button>
                        <Button
                            variant="dangerSoft"
                            size="compact"
                            disabled={list.updating}
                            onClick={row.remove}
                        >
                            Удалить
                        </Button>
                    </div>
                </article>
            ))}
            {list.data && <Pagination {...list.pagination} />}
            {list.message && list.pagination.page > 1 && (
                <Button variant="secondary" onClick={list.firstPage}>
                    На первую страницу
                </Button>
            )}
            {editor?.kind === 'new' && <RobotaEditor model={model} />}
            {editor?.kind === 'edit' && (
                <RobotaEditor model={model} id={editor.id} />
            )}
            {editor?.kind === 'delete' && (
                <Dialog
                    title="Удалить аккаунт Robota.ua?"
                    text={editor.account.username}
                    confirmLabel="Удалить"
                    confirmVariant="danger"
                    cancelLabel="Отмена"
                    onConfirm={model.remove}
                    onClose={model.close}
                    actionsDisabled={list.pending}
                    confirmPending={list.pending}
                    panelClassName={styles.dialog}
                />
            )}
        </section>
    );
};
