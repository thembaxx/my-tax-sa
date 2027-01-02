import { useCallback, useEffect, useState } from "react";

export type Theme = "system" | "light" | "dark";
const KEY = "my-tax-sa-theme";

function readTheme(): Theme {
  try {
    const value = localStorage.getItem(KEY) ?? localStorage.getItem("theme");
    if (value === "light" || value === "dark" || value === "system") return value;
  } catch {}
  return "system";
}

export function useTheme() {
  const [theme, setThemeState] = useState<Theme>(readTheme);
  const [systemDark, setSystemDark] = useState(
    () => typeof matchMedia === "function" && matchMedia("(prefers-color-scheme: dark)").matches,
  );
  const dark = theme === "dark" || (theme === "system" && systemDark);
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(media.matches);
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", dark ? "#000000" : "#EEEBE4");
    try {
      localStorage.setItem(KEY, theme);
    } catch {}
  }, [dark, theme]);
  const setTheme = useCallback((next: Theme) => setThemeState(next), []);
  const toggle = useCallback(() => setThemeState(dark ? "light" : "dark"), [dark]);
  return { theme, dark, setTheme, toggle };
}
