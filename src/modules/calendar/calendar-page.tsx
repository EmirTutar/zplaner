import glass from "@/components/glass/glass.module.css";

export default function CalendarPage() {
  return (
    <section className={`${glass.pane} p-6`}>
      <h1 className="text-2xl font-semibold">Calendar</h1>
      <p className="mt-2 opacity-75">Day, week, and month views land here.</p>
    </section>
  );
}
