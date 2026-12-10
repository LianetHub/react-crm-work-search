import { useState, useSyncExternalStore } from 'react';

const SIDEBAR_KEY = 'crm-sidebar';
const OVERLAY_QUERY = '(max-width: 1199px)';

function subscribeOverlay(onStoreChange: () => void): () => void {
    const media = window.matchMedia(OVERLAY_QUERY);
    media.addEventListener('change', onStoreChange);

    return () => media.removeEventListener('change', onStoreChange);
}

function getOverlaySnapshot(): boolean {
    return window.matchMedia(OVERLAY_QUERY).matches;
}

/** Below 1200px the expanded menu overlays content instead of pushing layout. */
export function useSidebarOverlayMode(): boolean {
    return useSyncExternalStore(subscribeOverlay, getOverlaySnapshot);
}

export function useSidebarCollapsed(): {
    collapsed: boolean;
    toggleCollapsed: () => void;
} {
    const [collapsed, setCollapsed] = useState(
        () => localStorage.getItem(SIDEBAR_KEY) === 'collapsed',
    );

    function toggleCollapsed(): void {
        setCollapsed((current) => {
            const next = !current;
            localStorage.setItem(SIDEBAR_KEY, next ? 'collapsed' : 'expanded');

            return next;
        });
    }

    return { collapsed, toggleCollapsed };
}
