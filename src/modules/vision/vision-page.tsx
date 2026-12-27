import glass from "@/components/glass/glass.module.css";

export default function VisionPage() {
  return (
    <section className={`${glass.pane} p-6`}>
      <h1 className="text-2xl font-semibold">Vision</h1>
      <p className="mt-2 opacity-75">Boards will open from this shelf.</p>
    </section>
  );
}
