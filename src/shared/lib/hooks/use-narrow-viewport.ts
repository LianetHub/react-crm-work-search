import { useSyncExternalStore } from 'react';

const NARROW_QUERY = '(max-width: 1023px)';

function subscribe(onStoreChange: () => void): () => void {
    const media = window.matchMedia(NARROW_QUERY);
    media.addEventListener('change', onStoreChange);

    return () => {
        media.removeEventListener('change', onStoreChange);
    };
}

function getSnapshot(): boolean {
    return window.matchMedia(NARROW_QUERY).matches;
}

export function useNarrowViewport(): boolean {
    return useSyncExternalStore(subscribe, getSnapshot);
}
