import type { FC } from 'react';
import { ToastNotice } from '@/shared/ui/toasts';
import { useNarrowViewport } from '@/app/use-narrow-viewport';
import { getToastConfig } from '../model/moderation-view-state';
import type { ReviewState } from '../model/types';

interface ModerationStatusProps {
  state: ReviewState;
  busy: boolean;
  error: string | undefined;
}

export const ModerationStatus: FC<ModerationStatusProps> = ({
  state,
  busy,
  error,
}) => {
  const narrow = useNarrowViewport();
  const toast = getToastConfig(state, narrow, busy, error);

  if (!toast) {
    return null;
  }

  return (
    <ToastNotice
      key={state}
      title={toast.title}
      text={toast.text}
      tone={toast.tone}
    />
  );
};
