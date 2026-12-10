import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { ArrowClockwiseIcon, PlusIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { ResultState } from '@/shared/ui/result-state';
import { Skeleton } from '@/shared/ui/skeleton';
import { DIRECT_IMPORT_PHONE_HINT } from '../model';
import { ImportProfile } from './import-profile';
import styles from './import.module.scss';
import type { ImportViewProps } from '../model/view-props';
import type { useImportView } from '../model/use-import-view';

type ImportResultProps = Pick<
    ImportViewProps,
    | 'state'
    | 'url'
    | 'phone'
    | 'candidate'
    | 'stale'
    | 'onPhone'
    | 'onAdd'
    | 'onCancel'
> &
    ReturnType<typeof useImportView>;

export const ImportResult: FC<ImportResultProps> = ({
    state,
    url,
    phone,
    candidate,
    stale,
    onPhone,
    onAdd,
    onCancel,
    narrow,
    busy,
    hasPreview,
    resultMessage,
    getResultAction,
}) => {
    if (state === 'loading') {
        return (
            <>
                <div
                    className={`crm-element crm-layout ${styles.desktopLoading}`}
                >
                    <Skeleton variant="card" />
                </div>
                <div
                    className={`crm-element crm-layout ${styles.mobileLoading}`}
                    aria-busy="true"
                    aria-label="Загрузка резюме"
                >
                    {Array.from({ length: 8 }, (_, i) => (
                        <span className="crm-element crm-content" key={i} />
                    ))}
                </div>
            </>
        );
    }
    if (hasPreview) {
        return (
            <div className={`crm-element crm-layout ${styles.columns}`}>
                {candidate ? (
                    <ImportProfile candidate={candidate} />
                ) : (
                    <div
                        className={`crm-element crm-layout ${styles.urlPanel}`}
                    >
                        <Title
                            as="h2"
                            className="crm-element crm-section-title"
                        >
                            Ссылка на резюме проверена
                        </Title>
                        <Text as="p" className="crm-element crm-text">
                            {url}
                        </Text>
                        <Text as="p" className="crm-element crm-text">
                            После подтверждения резюме будет загружено из
                            источника и опубликовано с указанным телефоном.
                        </Text>
                    </div>
                )}
                <aside className={`crm-element crm-aside ${styles.confirm}`}>
                    <Title as="h2" className="crm-element crm-section-title">
                        Добавление в базу
                    </Title>
                    <TextField
                        id="import-phone"
                        type="tel"
                        label="Телефон кандидата"
                        value={phone}
                        onChange={onPhone}
                        placeholder="+380 __ ___ __ __"
                        autoComplete="tel"
                        disabled={busy}
                        invalid={state === 'phoneinvalid'}
                    />
                    <Text
                        as="p"
                        className={`crm-element crm-text ${(state === 'phoneinvalid' ? styles.phoneError : undefined) ?? ''}`}
                    >
                        {state === 'phoneinvalid'
                            ? 'Укажите полный международный номер телефона.'
                            : DIRECT_IMPORT_PHONE_HINT}
                    </Text>
                    <Button
                        variant="primary"
                        disabled={Boolean(stale)}
                        pending={state === 'adding'}
                        pendingLabel={narrow ? 'Добавляем резюме…' : undefined}
                        icon={
                            state === 'adderror' && !narrow ? (
                                <ArrowClockwiseIcon
                                    className="crm-element crm-icon"
                                    data-refresh-icon
                                    size={20}
                                />
                            ) : (
                                <PlusIcon
                                    className="crm-element crm-icon"
                                    size={20}
                                />
                            )
                        }
                        onClick={onAdd}
                    >
                        {state === 'adderror'
                            ? 'Повторить добавление'
                            : 'Добавить резюме в базу'}
                    </Button>
                    <Button
                        variant="secondary"
                        disabled={busy}
                        onClick={onCancel}
                    >
                        Отменить
                    </Button>
                </aside>
            </div>
        );
    }

    return (
        state !== 'invalid' &&
        state !== 'link' && (
            <div className={`crm-element crm-layout ${styles.result}`}>
                <ResultState
                    title={resultMessage.title}
                    text={resultMessage.text}
                    actionLabel={resultMessage.actionLabel}
                    actionIcon={
                        !narrow && !['duplicate', 'success'].includes(state) ? (
                            <ArrowClockwiseIcon
                                className="crm-element crm-icon"
                                data-refresh-icon
                                size={20}
                            />
                        ) : undefined
                    }
                    onAction={getResultAction()}
                />
            </div>
        )
    );
};
