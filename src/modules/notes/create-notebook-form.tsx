import glass from "@/components/glass/glass.module.css";
import { createNotebook } from "@/modules/notes/actions";

export function CreateNotebookForm({
  labels,
}: {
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
    <form action={createNotebook} className={`${glass.pane} flex flex-col gap-3 p-4 sm:flex-row sm:items-end`}>
      <label className="block min-w-0 flex-1 text-sm">
        {labels.notebookTitle}
        <input
          name="title"
          required
          maxLength={200}
          placeholder={labels.createNotebook}
          className="mt-1 w-full rounded-full border border-white/40 bg-white/50 px-4 py-2"
        />
      </label>
      <label className="block text-sm">
        {labels.visibility}
        <select
          name="visibility"
          defaultValue="private"
          className="mt-1 w-full rounded-full border border-white/40 bg-white/50 px-4 py-2"
        >
          <option value="private">{labels.private}</option>
          <option value="household">{labels.household}</option>
        </select>
      </label>
      <button
        type="submit"
        className="rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
      >
        {labels.create}
      </button>
    </form>
  );
}
