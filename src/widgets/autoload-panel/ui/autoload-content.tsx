import { AutoloadCityRow } from './autoload-city-row';
import type { FC } from 'react';
import { Link } from 'react-router-dom';
import { Text } from '@/shared/ui/typography';
import { ToastNotice } from '@/shared/ui/toasts';
import { ArrowClockwiseIcon, FloppyDiskIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { ResultState } from '@/shared/ui/result-state';
import { getAutoloadResultMessage } from '../model';
import { AutoloadLoading } from './autoload-loading';
import type { AutoloadViewProps } from '../model/view-props';
import type { useAutoloadView } from '../model/use-autoload-view';
import styles from './autoload.module.scss';

interface AutoloadContentProps {
    p: AutoloadViewProps;
    model: ReturnType<typeof useAutoloadView>;
}

export const AutoloadContent: FC<AutoloadContentProps> = ({ p, model }) => {
    const { busy, result, notice, hasCities } = model;
    if (p.state === 'loading') {
        return <AutoloadLoading />;
    }
    if (result) {
        return (
            <ResultState
                {...getAutoloadResultMessage(p.state, p.message)}
                onAction={p.onRetry}
            />
        );
    }
    return (
        <>
            {notice &&
                !busy &&
                p.state !== 'search-empty' &&
                !p.addOpen &&
                (p.state === 'invalid' ? (
                    <Text
                        as="p"
                        className={`crm-element ${styles.validation}`}
                        role="alert"
                    >
                        {notice}
                    </Text>
                ) : (
                    <ToastNotice
                        title={notice}
                        tone={p.state === 'success' ? 'success' : 'danger'}
                    />
                ))}
            {!hasCities && (
                <div className={`crm-element ${styles.empty}`}>
                    <Text as="p">
                        {p.regions
                            ? 'Города ещё не добавлены'
                            : 'Для этого источника ещё нет городов'}
                    </Text>
                    {!p.regions && (
                        <Link
                            className={`crm-element ${styles.link}`}
                            to="/admin/regions"
                        >
                            Перейти в регионы
                        </Link>
                    )}
                </div>
            )}
            {p.cities.length > 0 && (
                <table
                    className={`crm-element ${styles.table}`}
                    aria-label={
                        p.regions
                            ? 'Регионы и источники'
                            : 'Настройки автовыгрузки'
                    }
                >
                    <thead className={`crm-element ${styles.head}`}>
                        <tr className={`crm-element ${styles.row}`}>
                            <th
                                className={`crm-element ${styles.cell}`}
                                scope="col"
                            >
                                Город
                            </th>
                            <th
                                className={`crm-element ${styles.cell}`}
                                scope="col"
                            >
                                {p.regions ? 'Work.ua' : 'Возраст, лет'}
                            </th>
                            <th
                                className={`crm-element ${styles.cell}`}
                                scope="col"
                            >
                                {p.regions ? 'Robota.ua' : 'Автовыгрузка'}
                            </th>
                        </tr>
                    </thead>
                    <tbody className={`crm-element ${styles.body}`}>
                        {p.cities.map((city) => (
                            <AutoloadCityRow
                                key={city.id}
                                city={city}
                                p={p}
                                busy={busy}
                            />
                        ))}
                    </tbody>
                </table>
            )}
            {p.dirty && (
                <div
                    className={`crm-element ${styles.actions}`}
                    role="group"
                    aria-label="Несохранённые настройки"
                >
                    <Button
                        variant="primary"
                        icon={
                            <FloppyDiskIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        }
                        disabled={busy}
                        pending={p.state === 'saving'}
                        onClick={p.onSave}
                    >
                        Сохранить настройки
                    </Button>
                    <Button
                        variant="secondary"
                        icon={
                            <ArrowClockwiseIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        }
                        disabled={busy}
                        onClick={p.onReset}
                    >
                        Сбросить изменения
                    </Button>
                </div>
            )}
        </>
    );
};
