import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/*
 * Tema terang / gelap.
 * - Pilihan disimpan di localStorage ('portfolio-theme').
 * - Kunjungan pertama mengikuti tema perangkat (prefers-color-scheme).
 * - Yang dipasang di <html>: atribut data-theme="light|dark", kelas "dark" (untuk Tailwind)
 *   dan color-scheme, supaya scrollbar & form ikut berganti.
 */

const KEY = 'portfolio-theme';
const ThemeContext = createContext({ theme: 'light', toggle: () => {}, setTheme: () => {} });

const initialTheme = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch (e) { /* abaikan */ }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(initialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try { localStorage.setItem(KEY, theme); } catch (e) { /* abaikan */ }
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const value = useMemo(() => ({ theme, toggle, setTheme }), [theme, toggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);