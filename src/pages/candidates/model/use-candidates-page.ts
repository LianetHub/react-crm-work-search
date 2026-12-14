import type { ListState } from './types';
import { useState } from 'react';
import { useNarrowViewport } from '@/shared/lib/hooks';
import { useCandidateList, useCandidateCard } from '@/features/candidates';

export function useCandidatesPage() {
    const model = useCandidateList();

    const narrow = useNarrowViewport();

    const previewId =
        model.state.selected ?? (narrow ? undefined : model.page?.items[0]?.id);

    const card = useCandidateCard(previewId);

    const [initialPreviewSettled, setInitialPreviewSettled] = useState(false);

    if (!initialPreviewSettled && previewId !== undefined && !card.loading) {
        setInitialPreviewSettled(true);
    }

    const waitingForPreview =
        !narrow &&
        !initialPreviewSettled &&
        Boolean(model.page?.items.length) &&
        previewId !== undefined &&
        card.loading;

    function getStatus(): ListState {
        if (model.pending || waitingForPreview) {
            return 'loading';
        }
        if (model.result?.kind === 'unavailable') {
            return 'unavailable';
        }
        if (model.failed || model.result?.kind === 'error') {
            if (
                model.result?.kind === 'error' &&
                model.result.code === 'network'
            ) {
                return 'offline';
            }

            return 'error';
        }
        if (model.page?.count) {
            return 'ready';
        }
        const hasSearchFilters = Boolean(
            model.state.cityIds?.length ||
            model.state.ageFrom !== undefined ||
            model.state.ageTo !== undefined ||
            model.state.gender,
        );
        if (
            model.baseCount === 0 &&
            model.state.source === 'all' &&
            !hasSearchFilters &&
            !model.state.statuses.length
        ) {
            return 'empty';
        }
        if (
            model.state.statuses.length === 1 &&
            model.state.statuses[0] === 'new' &&
            !hasSearchFilters
        ) {
            return 'seen';
        }

        return 'noresults';
    }

    const status: ListState = getStatus();

    return { model, narrow, previewId, card, status };
}
