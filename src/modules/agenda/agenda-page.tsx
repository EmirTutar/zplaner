import glass from "@/components/glass/glass.module.css";

export default function AgendaPage() {
  return (
    <section className={`${glass.pane} p-6`}>
      <h1 className="text-2xl font-semibold">Agenda</h1>
      <p className="mt-2 opacity-75">Books will stand on this shelf.</p>
    </section>
  );
}
