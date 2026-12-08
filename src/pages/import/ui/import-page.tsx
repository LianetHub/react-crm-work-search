import type { FC } from 'react';
import { ImportView } from '@/widgets/import-panel';
import { useResumeImport } from '../model/use-resume-import';

export const ImportPage: FC = () => {
  const model = useResumeImport();
  return <ImportView {...model} />;
};
