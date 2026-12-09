import { MoonIcon, SunIcon } from '@phosphor-icons/react';
import styles from './theme-switch.module.scss';

export interface ThemeSwitchProps {
    isDark: boolean;
    onToggle: () => void;
}
export function ThemeSwitch({ isDark, onToggle }: ThemeSwitchProps) {
    return (
        <button
            className={`crm-element crm-action crm-control ${styles.switch}`}
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label="Тёмная тема"
            onClick={onToggle}
        >
            <SunIcon
                size={20}
                weight="fill"
                className={`crm-element crm-icon ${styles.sun}`}
                aria-hidden="true"
            />
            <span className={`crm-element crm-content ${styles.track}`}>
                <span className={`crm-element crm-content ${styles.knob}`} />
            </span>
            <MoonIcon
                size={20}
                weight="fill"
                className={`crm-element crm-icon ${styles.moon}`}
                aria-hidden="true"
            />
        </button>
    );
}
