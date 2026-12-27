import glass from "@/components/glass/glass.module.css";
import { requireUser } from "@/modules/auth/session";

export default async function DashboardPage() {
  const user = await requireUser();
  return (
    <section className={`${glass.pane} p-6`}>
      <h1 className="text-3xl font-semibold">Hello, {user.name}</h1>
      <p className="mt-2 opacity-75">Your household day starts here.</p>
    </section>
  );
}
