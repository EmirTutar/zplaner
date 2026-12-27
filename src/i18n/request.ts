import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";
import { resolveSignedOutLocale } from "@/i18n/resolve-locale";

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  let locale: Locale = defaultLocale;

  if (requested && isLocale(requested)) {
    locale = requested;
  } else {
    const cookieStore = await cookies();
    const cookieLocale = cookieStore.get("zplaner_locale")?.value;
    if (cookieLocale && isLocale(cookieLocale)) {
      locale = cookieLocale;
    } else {
      const headerStore = await headers();
      locale = resolveSignedOutLocale(headerStore.get("accept-language"));
    }
  }

  return {
    locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
