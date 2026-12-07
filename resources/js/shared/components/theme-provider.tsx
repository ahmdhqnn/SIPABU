import * as React from 'react';

export type Theme = 'dark' | 'light' | 'system';

interface ThemeProviderState {
    theme: Theme;
    resolvedTheme: 'dark' | 'light';
    setTheme: (theme: Theme) => void;
}

const ThemeProviderContext = React.createContext<ThemeProviderState>({
    theme: 'system',
    resolvedTheme: 'light',
    setTheme: () => null,
});

interface ThemeProviderProps {
    children: React.ReactNode;
    defaultTheme?: Theme;
    storageKey?: string;
}

export function ThemeProvider({
    children,
    defaultTheme = 'light',
    storageKey = 'sipabu-ui-theme',
}: ThemeProviderProps) {
    const [theme, setThemeState] = React.useState<Theme>(() => {
        if (typeof window === 'undefined') return defaultTheme;
        return (localStorage.getItem(storageKey) as Theme) || defaultTheme;
    });

    const [resolvedTheme, setResolvedTheme] = React.useState<'dark' | 'light'>('light');

    React.useEffect(() => {
        const root = window.document.documentElement;
        const apply = (nextTheme: Theme) => {
            root.classList.remove('light', 'dark');
            const effective =
                nextTheme === 'system'
                    ? window.matchMedia('(prefers-color-scheme: dark)').matches
                        ? 'dark'
                        : 'light'
                    : nextTheme;
            root.classList.add(effective);
            setResolvedTheme(effective);
        };

        apply(theme);

        if (theme === 'system') {
            const media = window.matchMedia('(prefers-color-scheme: dark)');
            const listener = () => apply('system');
            media.addEventListener('change', listener);
            return () => media.removeEventListener('change', listener);
        }
    }, [theme]);

    const setTheme = React.useCallback(
        (next: Theme) => {
            localStorage.setItem(storageKey, next);
            setThemeState(next);
        },
        [storageKey]
    );

    return (
        <ThemeProviderContext.Provider value={{ theme, resolvedTheme, setTheme }}>
            {children}
        </ThemeProviderContext.Provider>
    );
}

export function useTheme() {
    const context = React.useContext(ThemeProviderContext);
    if (!context) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
}
