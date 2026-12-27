import glass from "@/components/glass/glass.module.css";
import { requireUser } from "@/modules/auth/session";

export default async function SettingsPage() {
  const user = await requireUser();
  return (
    <section className={`${glass.pane} p-6`}>
      <h1 className="text-2xl font-semibold">Settings</h1>
      <p className="mt-2 opacity-75">{user.email}</p>
    </section>
  );
}
