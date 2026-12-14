import { SearchCityField } from '@/features/candidates';
import type { FC } from 'react';
import { Text, Title } from '@/shared/ui/typography';
import { DownloadSimpleIcon } from '@phosphor-icons/react';
import { Button } from '@/shared/ui/button';
import { TextField } from '@/shared/ui/text-field';
import { ManualPhoneField } from './manual-phone-field';
import type { ImportViewProps } from '../model/view-props';
import styles from './link-import.module.scss';

export const ImportView: FC<ImportViewProps> = ({
    url,
    phone,
    source,
    searchCityId,
    onCity,
    cityError,
    pending,
    urlError,
    phoneError,
    onUrl,
    onPhone,
    onSubmit,
}) => (
    <form
        className={'crm-element crm-form ' + styles.form}
        data-import
        noValidate
        onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
        }}
    >
        <Title as="h2" className={'crm-element ' + styles.title}>
            Ссылка на резюме
        </Title>
        <div className={'crm-element crm-layout ' + styles.fields}>
            <TextField
                id="import-url"
                label="Прямая ссылка на резюме"
                required
                value={url}
                onChange={onUrl}
                placeholder="Вставьте ссылку Work.ua или Robota.ua"
                disabled={pending}
                autoComplete="off"
                error={urlError}
            />
            <SearchCityField
                id="import-search-city"
                required
                source={source}
                value={searchCityId}
                onChange={onCity}
                disabled={pending}
                error={cityError}
            />
            <ManualPhoneField
                id="import-phone"
                label="Телефон кандидата"
                required
                value={phone}
                onChange={onPhone}
                placeholder="+380 __ ___ __ __"
                disabled={pending}
                error={phoneError}
            />
            <Button
                type="submit"
                variant="primary"
                className={styles.submit}
                icon={
                    <DownloadSimpleIcon
                        className="crm-element crm-icon"
                        size={20}
                    />
                }
                disabled={!url.trim() || !phone.trim()}
                pending={pending}
            >
                Продолжить
            </Button>
        </div>
        <Text as="p" className={'crm-element ' + styles.hint}>
            Резюме будет загружено из источника и добавлено в базу с указанным
            телефоном.
        </Text>
    </form>
);
