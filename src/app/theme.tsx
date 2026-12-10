import {
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type FC,
    type ReactNode,
} from 'react';
import { ThemeContext, type Theme } from './hooks/use-theme';

const THEME_KEY = 'crm-theme';

function readTheme(): Theme {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') {
        return stored;
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
}

function applyTheme(theme: Theme) {
    document.documentElement.setAttribute('data-theme', theme);
}

interface ThemeProviderProps {
    children: ReactNode;
}

export const ThemeProvider: FC<ThemeProviderProps> = ({
    children,
}: ThemeProviderProps) => {
    const [theme, setTheme] = useState<Theme>(readTheme);
    const transitionTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
    useEffect(
        () => () => {
            clearTimeout(transitionTimer.current);
            document.documentElement.removeAttribute('data-theme-transition');
        },
        [],
    );

    useLayoutEffect(() => {
        applyTheme(theme);
    }, [theme]);

    function toggleTheme() {
        clearTimeout(transitionTimer.current);
        document.documentElement.setAttribute('data-theme-transition', '');
        transitionTimer.current = setTimeout(
            () =>
                document.documentElement.removeAttribute(
                    'data-theme-transition',
                ),
            300,
        );
        const next: Theme = theme === 'dark' ? 'light' : 'dark';
        localStorage.setItem(THEME_KEY, next);
        applyTheme(next);
        setTheme(next);
    }

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};
