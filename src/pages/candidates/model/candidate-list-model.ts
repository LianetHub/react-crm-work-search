import { RESUME_STATUS_LABELS } from '@/entities/candidate';
import { SOURCE_OPTIONS } from './candidate-list-messages';
import type { CandidateListViewProps } from './candidate-list-types';

export function candidateListModel({
    state,
    page,
    status,
    onFilter,
    onRetry,
}: Pick<
    CandidateListViewProps,
    'state' | 'page' | 'status' | 'onFilter' | 'onRetry'
>) {
    const total = ['loading', 'error', 'offline', 'unavailable'].includes(
        status,
    )
        ? undefined
        : (page?.count ?? 0);
    const source = SOURCE_OPTIONS.find(
        (item) => item.value === state.source,
    )!.label;
    const statusLabel = state.statuses.length
        ? state.statuses.map((item) => RESUME_STATUS_LABELS[item]).join(', ')
        : 'Все статусы';
    const reset = () =>
        onFilter({
            source: 'all',
            cityIds: undefined,
            ageFrom: undefined,
            ageTo: undefined,
            gender: undefined,
            statuses: [],
        });

    function getAction() {
        switch (status) {
            case 'noresults':
                return reset;
            case 'seen':
                return reset;
            default:
                return onRetry;
        }
    }

    const action = getAction();

    return { total, source, statusLabel, reset, action };
}
