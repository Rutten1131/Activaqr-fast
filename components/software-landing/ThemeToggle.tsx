"use client";

import { useEffect, useState } from "react";

type Theme = "light" | "dark";

export default function ThemeToggle({
  storageKey = "all-theme",
}: {
  storageKey?: string;
}) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const initial: Theme =
        saved === "dark" || saved === "light"
          ? saved
          : prefersDark
            ? "dark"
            : "light";
      document.documentElement.dataset.theme = initial;
      setTheme(initial);
    } catch {
      document.documentElement.dataset.theme = "light";
      setTheme("light");
    }
  }, [storageKey]);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      window.localStorage.setItem(storageKey, next);
    } catch {
      // Ignore storage errors in restricted contexts.
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      className="pdr-theme-toggle"
      onClick={toggle}
      aria-label="Cambiar entre modo día y noche"
      aria-pressed={theme === "dark"}
      title={theme === "dark" ? "Activar modo día" : "Activar modo noche"}
    >
      <svg className="pdr-theme-toggle__moon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M20 15.2A8.5 8.5 0 0 1 8.8 4 8.5 8.5 0 1 0 20 15.2Z"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <svg className="pdr-theme-toggle__sun" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.6" />
        <path
          d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
