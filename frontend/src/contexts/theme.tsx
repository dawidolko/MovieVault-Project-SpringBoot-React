/*
 * theme.tsx: the light and the dark theme. "system" follows the device, "light" and "dark" are kept in the browser.
 * public/theme.js puts the stored choice on the page before the first paint; this file changes it later.
 */
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

export type Theme = "light" | "dark";
export type ThemeMode = Theme | "system";

interface ThemeContextType {
  currentTheme: Theme;
  themeMode: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);
const DARK = "(prefers-color-scheme: dark)";

const stored = (): ThemeMode => {
  const mode = localStorage.getItem("themeMode");
  return mode === "light" || mode === "dark" ? mode : "system";
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [themeMode, setTheme] = useState<ThemeMode>(stored);
  const [systemIsDark, setSystemIsDark] = useState(() => matchMedia(DARK).matches);

  useEffect(() => {
    const query = matchMedia(DARK);
    const change = () => setSystemIsDark(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);

  useEffect(() => {
    if (themeMode === "system") {
      localStorage.removeItem("themeMode");
      delete document.documentElement.dataset.theme;
    } else {
      localStorage.setItem("themeMode", themeMode);
      document.documentElement.dataset.theme = themeMode;
    }
  }, [themeMode]);

  const currentTheme: Theme =
    themeMode === "system" ? (systemIsDark ? "dark" : "light") : themeMode;
  const toggleTheme = () => setTheme(currentTheme === "dark" ? "light" : "dark");

  return (
    <ThemeContext.Provider value={{ currentTheme, themeMode, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};
