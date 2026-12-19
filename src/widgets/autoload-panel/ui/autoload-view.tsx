import { SelectField } from '@/shared/ui/select-field';
import type { FC } from 'react';
import {
    FunnelIcon,
    MagnifyingGlassIcon,
    PlusIcon,
} from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { PageHeader } from '@/shared/ui/page-header';
import { Text } from '@/shared/ui/typography';
import { AUTOLOAD_NOTICES } from '../model';
import type { AutoloadState } from '../model';
import { CityCreateDialog } from './city-create-dialog';
import type { AutoloadViewProps } from '../model/view-props';
import { useAutoloadView } from '../model/use-autoload-view';
import { AutoloadContent } from './autoload-content';
import styles from './autoload.module.scss';

export type { AutoloadViewProps } from '../model/view-props';
export type { AutoloadState };

export const AutoloadView: FC<AutoloadViewProps> = (props) => {
    const model = useAutoloadView(props);
    const { busy } = model;
    return (
        <section
            className={`crm-element ${styles.page} ${props.dirty ? styles.pageWithActions : ''}`}
            data-autoload
            data-state={props.state}
        >
            <div className={styles.header}>
                <PageHeader
                    title="Регионы"
                    subtitle="Управляйте городами, автовыгрузкой и возрастом кандидатов"
                    className={styles.heading}
                />
                <div className={styles.headerActions}>
                    <Button
                        variant="secondary"
                        disabled={busy || model.result}
                        onClick={() => props.onOpenAdd(true)}
                    >
                        Удалённая работа
                    </Button>
                    <Button
                        variant="primary"
                        icon={
                            <PlusIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        }
                        disabled={busy}
                        onClick={() => props.onOpenAdd()}
                    >
                        Добавить город
                    </Button>
                </div>
            </div>
            <div className={`crm-element ${styles.panel}`}>
                <div className={`crm-element ${styles.toolbar}`}>
                    <div
                        className={`crm-element ${styles.tabs}`}
                        role="group"
                        aria-label="Источник автовыгрузки"
                    >
                        {(['work', 'robotaua'] as const).map((source) => (
                            <Button
                                key={source}
                                variant={
                                    props.source === source
                                        ? 'primary'
                                        : 'secondary'
                                }
                                aria-pressed={props.source === source}
                                disabled={busy}
                                onClick={() => props.onSource(source)}
                            >
                                {source === 'work' ? 'Work.ua' : 'Robota.ua'}
                            </Button>
                        ))}
                    </div>
                    <div className={styles.search}>
                        <MagnifyingGlassIcon
                            size={20}
                            className={styles.fieldIcon}
                            aria-hidden
                        />
                        <TextField
                            id="city-search"
                            label="Город"
                            value={props.query}
                            onChange={props.onQuery}
                            placeholder="Введите название города"
                            disabled={busy}
                            autoComplete="off"
                            clearable={Boolean(props.query)}
                        />
                    </div>
                    <div className={styles.filter}>
                        <FunnelIcon
                            size={20}
                            className={styles.fieldIcon}
                            aria-hidden
                        />
                        <SelectField
                            id="region-visibility"
                            label="Отображение городов"
                            hideLabel
                            value={props.visibility}
                            onChange={props.onVisibility}
                            disabled={busy}
                            options={[
                                { value: 'enabled', label: 'Включённые' },
                                { value: 'disabled', label: 'Выключенные' },
                                { value: 'hidden', label: 'Скрытые' },
                                { value: 'all', label: 'Все города' },
                            ]}
                        />
                    </div>
                    {model.hasCities &&
                        !props.cities.length &&
                        props.query.trim() && (
                            <Text
                                as="p"
                                className={`crm-element ${styles.searchEmpty}`}
                                role="status"
                            >
                                Город не найден
                            </Text>
                        )}
                </div>
                <AutoloadContent p={props} model={model} />
            </div>
            {props.addOpen && (
                <CityCreateDialog
                    nationwide={props.nationwide}
                    remoteCity={props.remoteCity}
                    busy={props.state === 'adding'}
                    error={
                        ['adderror', 'duplicate'].includes(props.state)
                            ? (props.message ?? AUTOLOAD_NOTICES[props.state])
                            : undefined
                    }
                    onSubmit={props.onSubmitAdd}
                    onClose={props.onCloseAdd}
                />
            )}
        </section>
    );
};
