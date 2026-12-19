import type { FC } from 'react';
import { Badge } from '@/shared/ui/badge';
import { Button } from '@/shared/ui/button';
import { Dialog } from '@/shared/ui/dialog';
import { Pagination } from '@/shared/ui/pagination';
import { SelectField } from '@/shared/ui/select-field';
import { Text, Title } from '@/shared/ui/typography';
import { useParserInstances } from '../model/use-parser-instances';
import { options, sources, parserTypes } from '../model/parser-display';
import { ParserState } from './parser-state';
import styles from './parsers.module.scss';

export const ParserInstances: FC = () => {
    const model = useParserInstances();
    const { list, rows } = model;

    return (
        <>
            <section className={`crm-element crm-card ${styles.panel}`}>
                <Title className={styles.title}>Новый экземпляр</Title>
                <div className={styles.fields}>
                    <SelectField
                        id="instance-source"
                        label="Источник"
                        options={options(sources)}
                        value={model.source}
                        onChange={model.changeSource}
                        error={list.fields.source}
                    />
                    <SelectField
                        id="instance-type"
                        label="Тип парсера"
                        options={options(parserTypes)}
                        value={model.parserType}
                        onChange={model.changeType}
                        error={list.fields.parser_type}
                    />
                    <Button
                        variant="primary"
                        pending={list.pending && !model.selectedTitle}
                        disabled={list.updating || !list.data}
                        onClick={model.start}
                    >
                        Запустить
                    </Button>
                </div>
                <Text className={styles.note}>
                    Каждый запуск создаёт отдельный экземпляр.
                </Text>
            </section>
            <section className={`crm-element crm-card ${styles.panel}`}>
                <div className={styles.header}>
                    <Title className={styles.title}>Экземпляры парсеров</Title>
                    <Button
                        variant="secondary"
                        size="compact"
                        disabled={list.pending}
                        pending={list.updating}
                        onClick={list.retry}
                    >
                        Обновить
                    </Button>
                </div>
                <ParserState {...list} />
                {rows?.length === 0 && <Text>Нет экземпляров</Text>}
                {rows?.map((row) => (
                    <article key={row.id} className={styles.row}>
                        <div className={styles.stack}>
                            <div className={styles.actions}>
                                <Title as="h3" className={styles.name}>
                                    {row.title}
                                </Title>
                                <Badge variant="tag" {...row.badge} />
                            </div>
                            <Text className={styles.note}>
                                PID {row.pid} · Запуск {row.started}
                            </Text>
                            <Text className={styles.note}>
                                Последний сигнал {row.heartbeat}
                            </Text>
                        </div>
                        <Button
                            variant="dangerSoft"
                            size="compact"
                            disabled={list.pending || list.updating}
                            onClick={row.select}
                        >
                            {row.action}
                        </Button>
                    </article>
                ))}
                {list.data && <Pagination {...list.pagination} />}
                {list.message && list.pagination.page > 1 && (
                    <Button variant="secondary" onClick={list.firstPage}>
                        На первую страницу
                    </Button>
                )}
            </section>
            {model.selectedTitle && (
                <Dialog
                    title="Удалить экземпляр?"
                    text={
                        model.selectedTitle +
                        '. Если процесс работает, он будет остановлен.'
                    }
                    confirmLabel="Удалить"
                    confirmVariant="danger"
                    cancelLabel="Отмена"
                    onConfirm={model.stop}
                    onClose={model.close}
                    confirmPending={list.pending}
                    actionsDisabled={list.pending}
                />
            )}
        </>
    );
};
