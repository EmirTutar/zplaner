import Link from "next/link";
import { getTranslations } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("landing");

  return (
    <main className={glass.ground}>
      <section className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-6 px-6">
        <div className={`${glass.pane} p-8`}>
          <p className="text-sm tracking-wide uppercase opacity-70">{t("kicker")}</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight">{t("title")}</h1>
          <p className="mt-4 max-w-xl text-base opacity-80">{t("body")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/setup`}
              className="rounded-full bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-white"
            >
              {t("setup")}
            </Link>
            <Link
              href={`/${locale}/login`}
              className={`${glass.surface} px-5 py-2.5 text-sm font-semibold`}
            >
              {t("login")}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
