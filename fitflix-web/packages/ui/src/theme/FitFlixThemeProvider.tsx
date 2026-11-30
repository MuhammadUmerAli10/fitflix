"use client";

import * as React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { lightTheme } from './lightTheme';
import { darkTheme } from './darkTheme';

const THEME_COOKIE = 'fitflix-theme-mode';

function getThemeCookie(): 'light' | 'dark' | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${THEME_COOKIE}=([^;]*)`));
  const value = match?.[1];
  return value === 'light' || value === 'dark' ? value : null;
}

function setThemeCookie(mode: 'light' | 'dark') {
  document.cookie = `${THEME_COOKIE}=${mode}; path=/; max-age=${365 * 24 * 60 * 60}; SameSite=Lax`;
}

interface ColorModeContextValue {
  mode: 'light' | 'dark';
  toggleColorMode: () => void;
}

export const ColorModeContext = React.createContext<ColorModeContextValue>({
  mode: 'light',
  toggleColorMode: () => {},
});

export function useColorMode() {
  return React.useContext(ColorModeContext);
}

export function FitFlixThemeProvider({
  children,
  defaultMode = 'light',
}: {
  children: React.ReactNode;
  defaultMode?: 'light' | 'dark';
}) {
  const [mode, setMode] = React.useState<'light' | 'dark'>(defaultMode);

  React.useEffect(() => {
    const stored = getThemeCookie();
    if (stored) {
      setMode(stored);
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setMode('dark');
    }
  }, []);

  const toggleColorMode = React.useCallback(() => {
    setMode((prev) => {
      const next = prev === 'light' ? 'dark' : 'light';
      setThemeCookie(next);
      return next;
    });
  }, []);

  const contextValue = React.useMemo(
    () => ({ mode, toggleColorMode }),
    [mode, toggleColorMode]
  );

  const theme = mode === 'light' ? lightTheme : darkTheme;

  return (
    <ColorModeContext.Provider value={contextValue}>
      <AppRouterCacheProvider options={{ key: 'fitflix', prepend: true }}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          {children}
        </ThemeProvider>
      </AppRouterCacheProvider>
    </ColorModeContext.Provider>
  );
}
