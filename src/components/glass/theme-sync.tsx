"use client";

import { useEffect } from "react";
import {
  resolveTheme,
  type ThemePreference,
} from "@/modules/settings/theme";

const storageKey = "zplaner-theme";

function applyTheme(preference: ThemePreference, persist: boolean) {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolved = resolveTheme(preference, prefersDark);
  const root = document.documentElement;
  root.dataset.theme = resolved;
  root.style.colorScheme = resolved;
  if (persist) {
    window.localStorage.setItem(storageKey, preference);
  }
  for (const node of document.querySelectorAll<HTMLElement>("[data-app-theme]")) {
    node.dataset.theme = resolved;
  }
}

export function ThemeSync({
  preference,
  persist = true,
}: {
  preference: ThemePreference;
  persist?: boolean;
}) {
  useEffect(() => {
    applyTheme(preference, persist);
    if (preference !== "system") {
      return;
    }
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system", persist);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [preference, persist]);

  return null;
}
