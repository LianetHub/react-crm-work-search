import { useMemo, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { createCandidateCitiesStore } from './candidate-cities-store';

export function useCandidateCities(
    owner: string | undefined,
    accessKey: string,
) {
    const client = useQueryClient();
    const store = useMemo(
        () => createCandidateCitiesStore(client, owner, accessKey),
        [client, owner, accessKey],
    );

    return useSyncExternalStore(store.subscribe, store.getSnapshot);
}
