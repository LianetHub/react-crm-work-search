import { useLayoutEffect, useState, type RefObject } from 'react';

/** Follow the trigger when content-sized controls wrap or the viewport changes. */
export function useAnchoredPanel(
    trigger: RefObject<HTMLElement | null>,
    panel: RefObject<HTMLElement | null>,
    enabled: boolean | string | null,
    containerSelector: string,
) {
    const [position, setPosition] = useState({ left: 0, top: 0 });
    useLayoutEffect(() => {
        if (!enabled) {
            return;
        }
        const control = trigger.current;
        const content = panel.current;
        const container = control?.closest(containerSelector);
        if (!control || !content || !container) {
            return;
        }

        function locate() {
            const button = control!.getBoundingClientRect();
            const box = container!.getBoundingClientRect();
            const left = Math.max(
                0,
                Math.min(
                    button.left - box.left,
                    box.width - content!.getBoundingClientRect().width,
                ),
            );
            const top = button.bottom - box.top + 8;
            setPosition((old) =>
                old.left === left && old.top === top ? old : { left, top },
            );
        }

        locate();
        const observer = new ResizeObserver(locate);
        observer.observe(control);
        observer.observe(content);
        observer.observe(container);
        window.addEventListener('resize', locate);
        window.addEventListener('scroll', locate, true);

        return () => {
            observer.disconnect();
            window.removeEventListener('resize', locate);
            window.removeEventListener('scroll', locate, true);
        };
    }, [trigger, panel, enabled, containerSelector]);

    return enabled ? position : undefined;
}
