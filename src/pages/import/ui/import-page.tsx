import { useState, type FC, type ReactNode } from 'react';
import { ImportView, ManualResumeView } from '@/widgets/import-panel';
import { Segmented } from '@/shared/ui/segmented';
import { useNavigationGuard } from '@/app/use-navigation-guard';
import { useResumeImport } from '../model/use-resume-import';
import { useManualResume } from '../model/use-manual-resume';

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
  return mode === 'manual' ? (
    <ManualImport modeControl={modeControl} />
  ) : (
    <LinkImport modeControl={modeControl} />
  );
};

const LinkImport: FC<{ modeControl: ReactNode }> = ({ modeControl }) => {
  const model = useResumeImport();
  return <ImportView {...model} modeControl={modeControl} />;
};

const ManualImport: FC<{ modeControl: ReactNode }> = ({ modeControl }) => {
  const model = useManualResume();
  return <ManualResumeView {...model} modeControl={modeControl} />;
};
