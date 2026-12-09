import type { CarouselState } from './types';

export function carouselHeaderLabel(
    count: number | undefined,
    state: CarouselState,
) {
    function getCountText(): 'кандидат' | 'кандидата' | 'кандидатов' {
        if (count === 1) {
            return 'кандидат';
        }
        if (
            count !== undefined &&
            count % 10 >= 2 &&
            count % 10 <= 4 &&
            !(count % 100 >= 12 && count % 100 <= 14)
        ) {
            return 'кандидата';
        }

        return 'кандидатов';
    }

    const countText = getCountText();

    function getSelectionLabel() {
        switch (state) {
            case 'loading':
                return 'Загружаем выборку…';
            case 'error':
                return 'Количество не загружено';
            default:
                return `${count ?? 0} ${countText} в выборке`;
        }
    }

    return getSelectionLabel();
}
