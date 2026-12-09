import { useNarrowViewport } from '@/shared/lib/hooks';
import { getActivityResultMessage } from '../model';
import type { ActivityDesktopProps } from '../model/view-props';

export function useActivityView(p: ActivityDesktopProps) {
    const mobile = useNarrowViewport();

    const resultMessage = getActivityResultMessage(p.state);

    return { mobile, resultMessage };
}
