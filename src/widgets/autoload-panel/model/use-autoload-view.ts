import { useNarrowViewport } from '@/shared/lib/hooks';
import { AUTOLOAD_NOTICES } from '../model';
import type { AutoloadViewProps } from '../model/view-props';

export function useAutoloadView(p: AutoloadViewProps) {
    const narrow = useNarrowViewport();

    const busy = [
        'loading',
        'saving',
        'adding',
        'deleting',
        'visibility-saving',
    ].includes(p.state);

    const result = ['error', 'offline', 'unavailable'].includes(p.state);

    const notice = p.message ?? AUTOLOAD_NOTICES[p.state];

    const hasCities = p.hasCities ?? p.cities.length > 0;

    return { narrow, busy, result, notice, hasCities };
}
