import { getTranslations } from "next-intl/server";
import { redirect } from "next/navigation";
import { CheerLayer } from "@/components/glass/cheer-layer";
import glass from "@/components/glass/glass.module.css";
import { loginWithPassword } from "@/modules/auth/actions";
import { getCurrentUser } from "@/modules/auth/session";

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { locale } = await params;
  const query = await searchParams;
  const t = await getTranslations("auth");
  if (await getCurrentUser()) {
    redirect("/");
  }

  return (
    <main className={`${glass.ground} grid min-h-dvh place-items-center px-6`} data-app-theme="" data-theme="light">
      <CheerLayer />
      <form action={loginWithPassword} className={`${glass.pane} ${glass.authPane} relative z-10 w-full max-w-md space-y-4 p-8`}>
        <h1 className="text-2xl font-semibold">{t("loginTitle")}</h1>
        {query.error === "invalid" ? (
          <p className="text-sm text-red-700">{t("invalid")}</p>
        ) : null}
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm">
          {t("email")}
          <input name="email" type="email" required className="mt-1 w-full rounded-full border border-white/40 bg-white/50 px-4 py-2" />
        </label>
        <label className="block text-sm">
          {t("password")}
          <input name="password" type="password" required className="mt-1 w-full rounded-full border border-white/40 bg-white/50 px-4 py-2" />
        </label>
        <button className={`${glass.btnPrimary} ${glass.btnBlock}`}>
          {t("submitLogin")}
        </button>
      </form>
    </main>
  );
}
