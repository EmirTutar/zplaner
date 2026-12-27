import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { CheerLayer } from "@/components/glass/cheer-layer";
import glass from "@/components/glass/glass.module.css";

export default async function LandingPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("landing");

  return (
    <main className={glass.ground} data-app-theme="" data-theme="light">
      <CheerLayer />
      <section className="relative z-10 mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-6 px-6">
        <div className={`${glass.pane} ${glass.authPane} p-8`}>
          <p className="text-sm opacity-70">{t("kicker")}</p>
          <h1 className="mt-3 text-4xl tracking-tight">{t("title")}</h1>
          <p className="mt-4 max-w-xl text-base opacity-80">{t("body")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={`/${locale}/setup`}
              className={glass.btnPrimary}
            >
              {t("setup")}
            </Link>
            <Link
              href={`/${locale}/login`}
              className={glass.btnGlass}
            >
              {t("login")}
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
