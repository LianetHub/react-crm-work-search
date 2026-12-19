import type { FC } from 'react';
import { Button } from '@/shared/ui/button';
import { SelectField } from '@/shared/ui/select-field';
import { TextField } from '@/shared/ui/text-field';
import { Text, Title } from '@/shared/ui/typography';
import type { ParserReportModel } from '../model/use-parser-report';
import { ParserState } from './parser-state';
import styles from './parsers.module.scss';

interface ParserFiltersProps {
    model: ParserReportModel;
}
export const ParserFilters: FC<ParserFiltersProps> = ({ model }) => {
    const { draft, change, busy, accounts, cities } = model;
    const workOnly = draft.source === 'work';
    return (
        <form
            className={`crm-element crm-card ${styles.panel}`}
            onSubmit={(event) => {
                event.preventDefault();
                if (!busy) {
                    model.apply();
                }
            }}
        >
            <Title className={styles.title}>Период и источник</Title>
            <div className={styles.filters}>
                <SelectField
                    id="report-source"
                    label="Источник"
                    value={draft.source}
                    onChange={change('source')}
                    options={model.sourceOptions}
                />
                <SelectField
                    id="report-city"
                    label="Город"
                    value={draft.city}
                    onChange={change('city')}
                    options={model.cityOptions}
                    disabled={!cities.data}
                />
                <TextField
                    id="report-from"
                    label="Начало, UTC"
                    type="datetime-local"
                    value={draft.start}
                    onChange={change('start')}
                />
                <TextField
                    id="report-to"
                    label="Конец, UTC"
                    type="datetime-local"
                    value={draft.end}
                    error={model.periodError}
                    onChange={change('end')}
                />
            </div>
            {cities.message && (
                <ParserState {...cities} title="Не удалось загрузить города" />
            )}
            <Text className={styles.note}>
                Без дат показан последний час. Начало периода включается, конец
                исключается.
            </Text>
            <Title as="h3" className={styles.name}>
                Только для сводки ошибок
            </Title>
            <div className={styles.filters}>
                <SelectField
                    id="report-type"
                    label="Тип парсера"
                    value={draft.type}
                    onChange={change('type')}
                    options={model.typeOptions}
                />
                <SelectField
                    id="report-category"
                    label="Категория"
                    value={draft.category}
                    onChange={change('category')}
                    options={model.categoryOptions}
                />
                <SelectField
                    id="report-account"
                    label="Аккаунт Robota.ua"
                    value={draft.account}
                    onChange={change('account')}
                    options={model.accountOptions}
                    disabled={workOnly || !accounts.data}
                />
                <TextField
                    id="report-login"
                    label="Или точный логин"
                    placeholder="Без учёта регистра"
                    disabled={workOnly}
                    value={draft.login}
                    onChange={change('login')}
                    autoComplete="off"
                />
            </div>
            {!workOnly && accounts.message && (
                <ParserState
                    {...accounts}
                    title="Не удалось загрузить аккаунты Robota.ua"
                />
            )}
            <div className={styles.actions}>
                <Button type="submit" variant="primary" pending={busy}>
                    Применить фильтры
                </Button>
                <Button
                    variant="secondary"
                    disabled={busy}
                    onClick={model.reset}
                >
                    Сбросить
                </Button>
            </div>
        </form>
    );
};
