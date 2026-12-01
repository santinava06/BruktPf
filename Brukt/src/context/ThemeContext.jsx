import React, { useState, useEffect, useMemo } from 'react';
import { ThemeProvider as MUIThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { getTheme } from '../theme';
import { isAndroidRuntime } from '../config/runtime';

import { ThemeContext } from '../hooks/useThemeMode';

function getInitialMode() {
  try {
    const saved = localStorage.getItem('brukt-theme-mode');
    if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
  } catch { /* noop */ }
  return isAndroidRuntime() ? 'dark' : 'system';
}

export const ThemeProvider = ({ children }) => {
  const [mode, setMode] = useState(getInitialMode);
  const [systemPrefersDark, setSystemPrefersDark] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Listen for system preference changes
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Persist preference
  useEffect(() => {
    try {
      localStorage.setItem('brukt-theme-mode', mode);
    } catch { /* noop */ }
  }, [mode]);

  const resolvedMode = useMemo(() => {
    if (mode === 'system') return systemPrefersDark ? 'dark' : 'light';
    return mode;
  }, [mode, systemPrefersDark]);

  const theme = useMemo(() => getTheme(resolvedMode), [resolvedMode]);

  // Sync data-theme attribute for CSS dark mode overrides
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', resolvedMode);
  }, [resolvedMode]);

  const toggleMode = () => {
    setMode((prev) => {
      if (prev === 'light') return 'dark';
      if (prev === 'dark') return 'system';
      return 'light';
    });
  };

  const setModeDirect = (newMode) => {
    setMode(newMode);
  };

  const value = useMemo(() => ({
    mode,
    resolvedMode,
    toggleMode,
    setMode: setModeDirect,
  }), [mode, resolvedMode]);

  return (
    <ThemeContext.Provider value={value}>
      <MUIThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </MUIThemeProvider>
    </ThemeContext.Provider>
  );
};
