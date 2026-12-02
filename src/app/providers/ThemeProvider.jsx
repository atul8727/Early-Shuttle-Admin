import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { STORAGE_KEYS } from '@/config/app/storageKeys';
import { storage } from '@/services/storage/storage';

const ThemeContext = createContext(null);
const query = '(prefers-color-scheme: dark)';

const readSaved = () => {
  const saved = storage.get(STORAGE_KEYS.theme);
  return saved === 'light' || saved === 'dark' ? saved : null;
};

/**
 * Light/dark theme. A saved choice wins; otherwise the system setting is followed (and tracked live).
 * The first paint is handled by the inline script in index.html, so there is no flash.
 */
export function ThemeProvider({ children }) {
  const [saved, setSaved] = useState(readSaved);
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(query).matches);

  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = (event) => setSystemDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const theme = saved ?? (systemDark ? 'dark' : 'light');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const setTheme = useCallback((next) => {
    storage.set(STORAGE_KEYS.theme, next);
    setSaved(next);
  }, []);

  const toggleTheme = useCallback(
    () => setTheme(theme === 'dark' ? 'light' : 'dark'),
    [theme, setTheme],
  );

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, setTheme, toggleTheme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

const ScopeContext = createContext(null);

/**
 * Renders children in a fixed theme regardless of the app theme (used by the UI Kit "Light vs Dark" view).
 * Portal content such as dialogs still follows the app theme.
 */
export function ThemeScope({ theme, className, children }) {
  return (
    <ScopeContext.Provider value={theme}>
      <div className={cn(theme, 'bg-background text-foreground', className)}>{children}</div>
    </ScopeContext.Provider>
  );
}

/** The theme that applies at this point in the tree (scope first, then the app theme). */
export function useResolvedTheme() {
  const scope = useContext(ScopeContext);
  const { theme } = useTheme();
  return scope ?? theme;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used inside ThemeProvider');
  return context;
}
