import {createContext, useContext, useEffect, useState} from 'react'

type Theme = 'dark' | 'light';
const ThemeContext = createContext<{
    theme: Theme;
    setTheme: (theme: Theme) => void;
} | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [theme, setTheme] = useState<Theme>('dark');

    useEffect(() => {
        const saved = (typeof window !== 'undefined' &&
            (localStorage.getItem('theme') as Theme | null)) || 'dark';
        setTheme(saved);
    }, []);

    useEffect(() => {
        const root = document.documentElement;
        root.classList.toggle('dark', theme === 'dark');
        localStorage.setItem('theme', theme);
    }, [theme]);
    
    return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) {
        return {
            theme: 'dark' as Theme,
            setTheme: () => {}
        };
    }
    return context;
}