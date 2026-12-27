import { NotebookPen } from "lucide-react";
import glass from "@/components/glass/glass.module.css";
import { CreateNotebookForm } from "@/modules/notes/create-notebook-form";

export function EmptyShelf({
  empty,
  labels,
}: {
  empty: string;
  labels: {
    createNotebook: string;
    notebookTitle: string;
    visibility: string;
    private: string;
    household: string;
    create: string;
  };
}) {
  return (
    <section className={`${glass.pane} flex flex-col items-center gap-4 px-6 py-12 text-center`}>
      <span className={glass.iconMark}>
        <NotebookPen size={20} aria-hidden="true" />
      </span>
      <p className="max-w-sm text-base opacity-80">{empty}</p>
      <div className="w-full max-w-xl text-left">
        <CreateNotebookForm labels={labels} />
      </div>
    </section>
  );
}
