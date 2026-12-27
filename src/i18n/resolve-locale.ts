import { defaultLocale, isLocale, type Locale } from "@/i18n/config";

export function resolveSignedOutLocale(
  browserLanguage: string | null,
): Locale {
  if (!browserLanguage) {
    return defaultLocale;
  }
  const tag = browserLanguage.trim().toLowerCase();
  const base = tag.split("-")[0] ?? "";
  if (isLocale(base)) {
    return base;
  }
  return defaultLocale;
}
