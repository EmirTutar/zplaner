import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { CheerLayer } from "@/components/glass/cheer-layer";
import glass from "@/components/glass/glass.module.css";
import { ThemeSync } from "@/components/glass/theme-sync";
import { IconRail } from "@/components/shell/icon-rail";
import { PageEnter } from "@/components/shell/page-enter";
import { requireUser } from "@/modules/auth/session";
import { isThemePreference } from "@/modules/settings/theme";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const locale = await getLocale();
  const messages = await getMessages();
  const nav = (messages as { nav: Record<string, string> }).nav;
  const preference = isThemePreference(user.theme) ? user.theme : "system";

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <ThemeSync preference={preference} />
      <div
        className={glass.ground}
        data-app-theme=""
        data-theme={preference === "dark" ? "dark" : "light"}
        data-ground={user.ground}
      >
        <CheerLayer />
        <IconRail
          labels={{
            dashboard: nav.dashboard,
            agenda: nav.agenda,
            notes: nav.notes,
            calendar: nav.calendar,
            vision: nav.vision,
            search: nav.search,
            settings: nav.settings,
          }}
        />
        <div className="relative z-10 min-h-dvh px-4 pt-6 pb-24 md:pr-6 md:pb-6 md:pl-28">
          <PageEnter>{children}</PageEnter>
        </div>
      </div>
    </NextIntlClientProvider>
  );
}
