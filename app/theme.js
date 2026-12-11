"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

const KEY = "theme";
const listeners = new Set();
const read = () => (typeof window === "undefined" ? "system" : localStorage.getItem(KEY) || "system");
const systemDark = () => typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;

/** Resolve "light" | "dark" | "system" to the theme actually shown and apply it to <html data-theme>. */
export function applyTheme(pref = read()) {
  const resolved = pref === "system" ? (systemDark() ? "dark" : "light") : pref;
  document.documentElement.dataset.theme = resolved;
  return resolved;
}

/** Inline script for <head>: sets data-theme before first paint to avoid a light flash. */
export const themeScript = `try{var t=localStorage.getItem("${KEY}")||"system";if(t==="system")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;

/**
 * const { theme, resolved, setTheme, toggle } = useTheme();
 * theme: user preference ("light" | "dark" | "system"); resolved: what is on screen.
 */
export function useTheme() {
  const theme = useSyncExternalStore(
    cb => { listeners.add(cb); return () => listeners.delete(cb); },
    read,
    () => "system",
  );
  const resolved = theme === "system" ? (typeof window !== "undefined" && systemDark() ? "dark" : "light") : theme;

  useEffect(() => {
    applyTheme(theme);
    if (theme !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => { applyTheme("system"); listeners.forEach(l => l()); };
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [theme]);

  const setTheme = useCallback(next => {
    localStorage.setItem(KEY, next);
    applyTheme(next);
    listeners.forEach(l => l());
  }, []);
  const toggle = useCallback(() => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"), [setTheme]);

  return { theme, resolved, setTheme, toggle };
}
