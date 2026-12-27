import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import glass from "@/components/glass/glass.module.css";
import { setupHousehold, userCount } from "@/modules/auth/actions";

export default async function SetupPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if ((await userCount()) > 0) {
    redirect(`/${locale}/login`);
  }
  const t = await getTranslations("auth");

  return (
    <main className={`${glass.ground} grid min-h-dvh place-items-center px-6`}>
      <form action={setupHousehold} className={`${glass.pane} w-full max-w-md space-y-4 p-8`}>
        <h1 className="text-2xl font-semibold">{t("setupTitle")}</h1>
        <p className="text-sm opacity-75">{t("setupBody")}</p>
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm">
          {t("name")}
          <input name="name" required className="mt-1 w-full rounded-full border border-white/40 bg-white/50 px-4 py-2" />
        </label>
        <label className="block text-sm">
          {t("household")}
          <input name="household" required className="mt-1 w-full rounded-full border border-white/40 bg-white/50 px-4 py-2" />
        </label>
        <label className="block text-sm">
          {t("email")}
          <input name="email" type="email" required className="mt-1 w-full rounded-full border border-white/40 bg-white/50 px-4 py-2" />
        </label>
        <label className="block text-sm">
          {t("password")}
          <input name="password" type="password" minLength={8} required className="mt-1 w-full rounded-full border border-white/40 bg-white/50 px-4 py-2" />
        </label>
        <button className="w-full rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white">
          {t("submitSetup")}
        </button>
      </form>
    </main>
  );
}
