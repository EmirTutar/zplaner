import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";
import { IconRail } from "@/components/shell/icon-rail";
import { requireUser } from "@/modules/auth/session";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const messages = await getMessages();
  const nav = (messages as { nav: Record<string, string> }).nav;

  return (
    <NextIntlClientProvider locale={user.locale} messages={messages}>
      <div className={glass.ground} data-theme={user.theme === "dark" ? "dark" : "light"}>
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
        <div className="min-h-dvh px-4 pt-6 pb-24 md:pr-6 md:pb-6 md:pl-28">{children}</div>
      </div>
    </NextIntlClientProvider>
  );
}
