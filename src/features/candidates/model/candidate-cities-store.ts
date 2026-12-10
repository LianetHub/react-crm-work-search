import type { QueryClient } from '@tanstack/react-query';
import type {
    Candidate,
    CityOption,
    Page,
    Result,
} from '@/shared/api/contracts';
import { candidateCityOptions } from './candidate-city-options';

export function createCandidateCitiesStore(
    client: QueryClient,
    owner: string | undefined,
    accessKey: string,
) {
    let snapshot: CityOption[] = [];

    function getSnapshot() {
        const pages = client.getQueriesData<Result<Page<Candidate>>>({
            predicate: ({ queryKey }) =>
                queryKey[0] === 'candidates' &&
                queryKey[1] === owner &&
                ['list', 'carousel', 'base'].includes(String(queryKey[2])) &&
                queryKey.at(-1) === accessKey,
        });
        const candidates = pages.flatMap(([, result]) =>
            result?.kind === 'ok' ? result.data.items : [],
        );
        const next = candidateCityOptions(candidates);
        const unchanged =
            next.length === snapshot.length &&
            next.every((city, index) => city.code === snapshot[index]?.code);

        if (!unchanged) {
            snapshot = next;
        }

        return snapshot;
    }

    return {
        getSnapshot,
        subscribe: (onChange: () => void) =>
            client.getQueryCache().subscribe(onChange),
    };
}
