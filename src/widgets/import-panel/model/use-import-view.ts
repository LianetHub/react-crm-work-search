import { useNarrowViewport } from '@/shared/lib/hooks';
import { sourceLabel } from '@/features/queue';
import { getImportResultMessage } from '../model';
import type { ImportViewProps } from '../model/view-props';

export function useImportView({
    state,
    candidate,
    error,
    stale,
    onLoad,
    onOpen,
}: ImportViewProps) {
    const narrow = useNarrowViewport();

    const busy = state === 'loading' || state === 'adding';

    const hasPreview = [
        'direct',
        'adding',
        'adderror',
        'phoneinvalid',
    ].includes(state);

    const advanced = hasPreview || state === 'duplicate' || state === 'success';

    function getStep() {
        if (['adding', 'adderror', 'success'].includes(state)) {
            return 2;
        }
        if (advanced) {
            return 1;
        }

        return 0;
    }

    const step = getStep();

    const resultMessage = getImportResultMessage(
        state,
        candidate?.fullName ?? undefined,
        candidate ? sourceLabel(candidate.source) : undefined,
        error,
    );

    function getResultAction() {
        if (['duplicate', 'success'].includes(state)) {
            return onOpen;
        }
        if (state === 'notfound') {
            return () => document.getElementById('import-url')?.focus();
        }

        return onLoad;
    }

    function getLinkHint() {
        if (stale) {
            return 'Ссылка изменена. Проверьте её заново.';
        }
        if (state === 'invalid') {
            return 'Нужна прямая ссылка на резюме Work.ua или Robota.ua';
        }
        if (narrow) {
            return 'Work.ua и Robota.ua. Источник определяется по ссылке.';
        }

        return 'Вставьте прямую ссылку Work.ua или Robota.ua. Источник определяется автоматически.';
    }

    return {
        narrow,
        busy,
        hasPreview,
        advanced,
        step,
        resultMessage,
        getResultAction,
        getLinkHint,
    };
}
