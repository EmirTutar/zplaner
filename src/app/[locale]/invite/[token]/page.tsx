import { getTranslations } from "next-intl/server";
import { CheerLayer } from "@/components/glass/cheer-layer";
import glass from "@/components/glass/glass.module.css";
import { acceptInvite } from "@/modules/household/accept-invite";

export default async function InvitePage({
  params,
}: {
  params: Promise<{ locale: string; token: string }>;
}) {
  const { locale, token } = await params;
  const t = await getTranslations("auth");

  return (
    <main className={`${glass.ground} grid min-h-dvh place-items-center px-6`} data-app-theme="" data-theme="light">
      <CheerLayer />
      <form action={acceptInvite} className={`${glass.pane} ${glass.authPane} relative z-10 w-full max-w-md space-y-4 p-8`}>
        <h1 className="text-2xl font-semibold">{t("inviteTitle")}</h1>
        <input type="hidden" name="token" value={token} />
        <input type="hidden" name="locale" value={locale} />
        <label className="block text-sm">
          {t("name")}
          <input name="name" required className="mt-1 w-full rounded-full px-4 py-2" />
        </label>
        <label className="block text-sm">
          {t("email")}
          <input name="email" type="email" required className="mt-1 w-full rounded-full px-4 py-2" />
        </label>
        <label className="block text-sm">
          {t("password")}
          <input name="password" type="password" minLength={8} required className="mt-1 w-full rounded-full px-4 py-2" />
        </label>
        <button className={`${glass.btnPrimary} ${glass.btnBlock}`}>
          {t("inviteSubmit")}
        </button>
      </form>
    </main>
  );
}
