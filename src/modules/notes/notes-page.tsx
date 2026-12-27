import glass from "@/components/glass/glass.module.css";

export default function NotesPage() {
  return (
    <section className={`${glass.pane} p-6`}>
      <h1 className="text-2xl font-semibold">Notes</h1>
      <p className="mt-2 opacity-75">Notebooks will stand on this shelf.</p>
    </section>
  );
}
