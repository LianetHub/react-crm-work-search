import { useEffect, useRef, useState } from 'react';

/** Fast/cache hits stay instant; once visible, a skeleton never flashes. */
export function usePageLoading(
    pending: boolean,
    immediate = false,
    minimumDuration = 1500,
) {
    const [visible, setVisible] = useState(immediate && pending);
    const shownAt = useRef(0);
    useEffect(() => {
        if (visible && shownAt.current === 0) {
            shownAt.current = Date.now();
        }
        if (pending) {
            if (visible) {
                return;
            }
            const timer = window.setTimeout(
                () => {
                    shownAt.current = Date.now();
                    setVisible(true);
                },
                immediate ? 0 : 150,
            );

            return () => window.clearTimeout(timer);
        }
        if (!visible) {
            return;
        }
        const timer = window.setTimeout(
            () => setVisible(false),
            Math.max(0, minimumDuration - (Date.now() - shownAt.current)),
        );

        return () => window.clearTimeout(timer);
    }, [pending, visible, immediate, minimumDuration]);

    return minimumDuration === 0 ? pending && visible : visible;
}
