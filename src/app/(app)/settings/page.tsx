import glass from "@/components/glass/glass.module.css";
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

  return (
    <div className="space-y-4">
      <section className={`${glass.pane} space-y-4 p-6`}>
        <h1 className="text-2xl font-semibold">Settings</h1>
        <p className="opacity-75">{user.email}</p>
        <form action={updateLocale} className="flex flex-wrap items-center gap-3">
          <label className="text-sm">
            Language
            <select name="locale" defaultValue={user.locale} className="ml-2 rounded-full px-3 py-1">
              <option value="en">English</option>
              <option value="de">Deutsch</option>
              <option value="tr">Türkçe</option>
            </select>
          </label>
          <button className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm text-white">Save</button>
        </form>
        <form action={updateTheme} className="flex flex-wrap items-center gap-3">
          <label className="text-sm">
            Theme
            <select name="theme" defaultValue={user.theme} className="ml-2 rounded-full px-3 py-1">
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </label>
          <button className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm text-white">Save</button>
        </form>
        <form action={updateGround} className="flex flex-wrap items-center gap-3">
          <label className="text-sm">
            Ground
            <select name="ground" defaultValue={user.ground} className="ml-2 rounded-full px-3 py-1">
              <option value="dawn">Dawn</option>
              <option value="ocean">Ocean</option>
              <option value="forest">Forest</option>
              <option value="lavender">Lavender</option>
              <option value="sunset">Sunset</option>
              <option value="sand">Sand</option>
            </select>
          </label>
          <button className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm text-white">Save</button>
        </form>
        <form action={updateTimezone} className="flex flex-wrap items-center gap-3">
          <label className="text-sm">
            Timezone
            <input
              name="timezone"
              defaultValue={user.timezone}
              className="ml-2 rounded-full px-3 py-1"
            />
          </label>
          <button className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm text-white">Save</button>
        </form>
      </section>
      <section className={`${glass.pane} space-y-4 p-6`}>
        <h2 className="text-xl font-semibold">Household</h2>
        <form action={renameHousehold} className="flex flex-wrap items-center gap-3">
          <input name="name" defaultValue="" placeholder="Household name" className="rounded-full px-3 py-1" />
          <button className="rounded-full bg-[var(--accent)] px-4 py-1.5 text-sm text-white">Rename</button>
        </form>
        <InviteButton createInvite={createInviteLink} />
      </section>
    </div>
  );
}
