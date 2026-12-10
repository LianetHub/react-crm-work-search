import type { CarouselState } from './types';
import { useState } from 'react';
import { usePageLoading, useCarousel } from '@/features/candidates';
import { RESUME_STATUS_LABELS } from '@/entities/candidate';
import { useNarrowViewport } from '@/shared/lib/hooks';

export function useCarouselPage() {
    const model = useCarousel();
    const card = model.card;

    const narrow = useNarrowViewport();

    const [filters, setFilters] = useState(false);

    const showSkeleton = usePageLoading(model.moving, false, 0);

    function getSource(): 'Work.ua' | 'Robota.ua' | 'Все источники' {
        switch (model.state.source) {
            case 'work':
                return 'Work.ua';
            case 'robotaua':
                return 'Robota.ua';
            default:
                return 'Все источники';
        }
    }

    const source = getSource();

    const status =
        model.state.statuses.map((s) => RESUME_STATUS_LABELS[s]).join(', ') ||
        'Все статусы';

    function getState(): CarouselState {
        if (model.end) {
            return 'end';
        }
        if (model.loading) {
            return 'loading';
        }
        if (model.issue) {
            return 'error';
        }
        if (model.page?.count === 0 && !card.candidate) {
            return 'empty';
        }
        if (card.candidate) {
            return 'ready';
        }

        return 'loading';
    }

    const state: CarouselState = getState();

    const count = model.end ? 0 : model.page?.count;

    const candidate = card.candidate;

    const selectedCity =
        model.cities.find((c) => c.code === model.state.city)?.label ??
        'Выбранный город';

    function getResultAction() {
        switch (state) {
            case 'end':
                return model.toList;
            case 'empty':
                return () => setFilters(true);
            default:
                return model.retry;
        }
    }

    return {
        model,
        card,
        narrow,
        filters,
        setFilters,
        showSkeleton,
        source,
        status,
        state,
        count,
        candidate,
        selectedCity,
        getResultAction,
    };
}
