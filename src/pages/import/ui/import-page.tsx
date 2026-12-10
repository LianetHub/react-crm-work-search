import { useState, type FC } from 'react';
import { ImportView, ManualResumeView } from '@/widgets/import-panel';
import { Segmented } from '@/shared/ui/segmented';
import { PageHeader } from '@/shared/ui/page-header';
import { useNavigationGuard } from '@/app/hooks';
import { useResumeImport } from '../model/use-resume-import';
import { useManualResume } from '../model/use-manual-resume';
import styles from './import-page.module.scss';

export const ImportPage: FC = () => {
    const [mode, setMode] = useState('link');
    const guard = useNavigationGuard();
    const modeControl = (
        <Segmented
            label="Способ добавления резюме"
            value={mode}
            options={[
                { value: 'link', label: 'По ссылке' },
                { value: 'manual', label: 'Вручную' },
            ]}
            onChange={(value) => {
                if (value !== mode) {
                    guard.request(() => setMode(value));
                }
            }}
        />
    );

    return (
        <div className={`crm-element crm-layout ${styles.page}`}>
            <PageHeader
                title="Добавить резюме"
                subtitle={
                    mode === 'manual'
                        ? 'Заполните данные вручную'
                        : 'Ручная загрузка резюме'
                }
                className={styles.heading}
            />
            {modeControl}
            {mode === 'manual' ? <ManualImport /> : <LinkImport />}
        </div>
    );
};

const LinkImport: FC = () => {
    const model = useResumeImport();

    return <ImportView {...model} />;
};

const ManualImport: FC = () => {
    const model = useManualResume();

    return <ManualResumeView {...model} />;
};
