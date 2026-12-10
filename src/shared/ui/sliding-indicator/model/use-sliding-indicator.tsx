import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import styles from '../ui/sliding-indicator.module.scss';

export function useSlidingIndicator(value: string) {
    const ref = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<CSSProperties>();
    useLayoutEffect(() => {
        const group = ref.current;
        if (!group) {
            return;
        }

        function measure() {
            const active = group!.querySelector<HTMLButtonElement>(
                'button[aria-checked="true"],button[aria-pressed="true"]',
            );
            if (!active) {
                setPosition(undefined);

                return;
            }
            const style = getComputedStyle(active);
            setPosition({
                width: active.offsetWidth,
                height: active.offsetHeight,
                transform:
                    'translate(' +
                    active.offsetLeft +
                    'px,' +
                    active.offsetTop +
                    'px)',
                borderRadius: style.borderRadius,
            });
        }

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(group);
        for (const button of group.querySelectorAll('button')) {
            observer.observe(button);
        }

        return () => observer.disconnect();
    }, [value]);

    return {
        ref,
        indicator: position ? (
            <span
                className={`crm-element crm-content ${styles.indicator}`}
                style={position}
                aria-hidden="true"
                data-sliding-indicator
            />
        ) : null,
    };
}
