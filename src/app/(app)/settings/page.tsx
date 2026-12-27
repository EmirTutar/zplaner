import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";
import { MotionToggle } from "@/components/glass/motion-toggle";
import { db } from "@/db/client";
import { households } from "@/db/schema";
import { createInviteLink, renameHousehold } from "@/modules/household/actions";
import { requireUser } from "@/modules/auth/session";
import {
  updateGround,
  updateLocale,
  updateTheme,
  updateTimezone,
} from "@/modules/settings/actions";
import { InviteButton } from "@/modules/household/invite-button";

export default async function SettingsPage() {
  const user = await requireUser();
  const t = await getTranslations("settingsPage");
  const common = await getTranslations("common");
  const [household] = await db
    .select({ name: households.name })
    .from(households)
    .where(eq(households.id, user.householdId))
    .limit(1);

  return (
    <div className="space-y-4">
      <section className={`${glass.pane} space-y-4 p-6`}>
        <h1 className="text-3xl">{t("title")}</h1>
        <p className="opacity-75">{user.email}</p>
        <form action={updateLocale} className="flex flex-wrap items-center gap-3">
          <label className="text-sm">
            {t("language")}
            <select
              key={user.locale}
              name="locale"
              defaultValue={user.locale}
              className="ml-2 rounded-full px-3 py-1"
            >
              <option value="en">English</option>
              <option value="de">Deutsch</option>
              <option value="tr">Türkçe</option>
            </select>
          </label>
          <button className={glass.btnPrimary} type="submit">
            {common("save")}
          </button>
        </form>
        <form action={updateTheme} className="flex flex-wrap items-center gap-3">
          <label className="text-sm">
            {t("theme")}
            <select
              key={user.theme}
              name="theme"
              defaultValue={user.theme}
              className="ml-2 rounded-full px-3 py-1"
            >
              <option value="system">{t("themeSystem")}</option>
              <option value="light">{t("themeLight")}</option>
              <option value="dark">{t("themeDark")}</option>
            </select>
          </label>
          <button className={glass.btnPrimary} type="submit">
            {common("save")}
          </button>
        </form>
        <form action={updateGround} className="flex flex-wrap items-center gap-3">
          <label className="text-sm">
            {t("ground")}
            <select
              key={user.ground}
              name="ground"
              defaultValue={user.ground}
              className="ml-2 rounded-full px-3 py-1"
            >
              <option value="dawn">{t("groundDawn")}</option>
              <option value="ocean">{t("groundOcean")}</option>
              <option value="forest">{t("groundForest")}</option>
              <option value="lavender">{t("groundLavender")}</option>
              <option value="sunset">{t("groundSunset")}</option>
              <option value="sand">{t("groundSand")}</option>
            </select>
          </label>
          <button className={glass.btnPrimary} type="submit">
            {common("save")}
          </button>
        </form>
        <MotionToggle variant="row" />
        <form action={updateTimezone} className="flex flex-wrap items-center gap-3">
          <label className="text-sm">
            {t("timezone")}
            <input
              key={user.timezone}
              name="timezone"
              defaultValue={user.timezone}
              className="ml-2 rounded-full px-3 py-1"
            />
          </label>
          <button className={glass.btnPrimary} type="submit">
            {common("save")}
          </button>
        </form>
      </section>
      <section className={`${glass.pane} space-y-4 p-6`}>
        <h2 className="text-xl font-semibold">{t("household")}</h2>
        <form action={renameHousehold} className="flex flex-wrap items-center gap-3">
          <input
            name="name"
            defaultValue={household?.name ?? ""}
            placeholder={t("householdName")}
            className="rounded-full px-3 py-1"
          />
          <button className={glass.btnPrimary} type="submit">
            {t("rename")}
          </button>
        </form>
        <InviteButton createInvite={createInviteLink} label={t("createInvite")} />
      </section>
    </div>
  );
}
