import { Text, Title } from '@/shared/ui/typography';
import { DownloadSimpleIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { Badge } from '@/shared/ui/badge';
import { TextField } from '@/shared/ui/text-field';
import { ToastNotice } from '@/shared/ui/toasts';
import type { ImportState } from '../model';
import styles from './import.module.scss';
import type { ImportViewProps } from '../model/view-props';
import { useImportView } from '../model/use-import-view';
import { ImportResult } from './import-result';

export type { ImportViewProps } from '../model/view-props';

export type { ImportState };

export function ImportView(props: ImportViewProps) {
    const { state, url, error, warning, onUrl, onLoad } = props;

    const model = useImportView(props);
    const { narrow, busy, advanced, step, getLinkHint } = model;

    return (
        <section
            className={`crm-element crm-section ${styles.page}`}
            data-import
            data-state={state}
        >
            <div
                className={`crm-element crm-layout ${styles.steps}`}
                aria-label={`Шаг ${step + 1} из 3`}
            >
                {(narrow
                    ? ['1. Ссылка', '2. Проверка', '3. Добавление']
                    : [
                          'Шаг 1: Ссылка',
                          'Шаг 2: Проверка данных',
                          'Шаг 3: Добавление',
                      ]
                ).map((label, i) => {
                    function getTone(): 'success' | 'accent' | 'muted' {
                        if (state === 'success' || (advanced && i < step)) {
                            return 'success';
                        }
                        if (i === step) {
                            return 'accent';
                        }

                        return 'muted';
                    }

                    return (
                        <Badge
                            key={label}
                            variant="tag"
                            tone={getTone()}
                            label={label}
                        />
                    );
                })}
            </div>
            <form
                className={`crm-element crm-form ${styles.urlPanel} ${state === 'invalid' ? styles.invalid : ''}`}
                onSubmit={(e) => {
                    e.preventDefault();
                    onLoad();
                }}
            >
                <Title as="h2" className="crm-element crm-section-title">
                    Ссылка на резюме
                </Title>
                <div className={`crm-element crm-layout ${styles.urlRow}`}>
                    <div
                        className={`crm-element crm-layout ${styles.urlField}`}
                    >
                        <TextField
                            id="import-url"
                            label="Прямая ссылка на резюме"
                            value={url}
                            onChange={onUrl}
                            placeholder="Вставьте ссылку Work.ua или Robota.ua"
                            disabled={busy}
                            autoComplete="off"
                            invalid={state === 'invalid'}
                        />
                        <Text as="p" className="crm-element crm-text">
                            {getLinkHint()}
                        </Text>
                    </div>
                    <Button
                        type="submit"
                        variant="primary"
                        icon={
                            <DownloadSimpleIcon
                                className="crm-element crm-icon"
                                size={20}
                            />
                        }
                        disabled={
                            (!narrow && !url.trim()) || state === 'adding'
                        }
                        pending={state === 'loading'}
                        pendingLabel={narrow ? 'Продолжить' : undefined}
                    >
                        Продолжить
                    </Button>
                </div>
            </form>
            {<ImportResult {...props} {...model} />}
            {warning && state === 'direct' && (
                <ToastNotice
                    key="direct-warning"
                    title="Без предпросмотра"
                    text={warning}
                    tone="warning"
                />
            )}
            {state === 'adderror' && (
                <ToastNotice
                    key={state}
                    title="Не удалось добавить резюме"
                    text={error || 'Попробуйте ещё раз позже.'}
                    tone="danger"
                />
            )}
        </section>
    );
}
