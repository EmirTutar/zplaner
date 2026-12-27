"use client";

import { useState } from "react";
import Link from "next/link";
import { FilePlus, Trash2 } from "lucide-react";
import glass from "@/components/glass/glass.module.css";
import {
  createNote,
  deleteNote,
  deleteNotebook,
  renameNotebook,
  updateNotebookVisibility,
} from "@/modules/notes/actions";
import { NoteEditor } from "@/modules/notes/note-editor";

type WorkspaceLabels = {
  back: string;
  renameNotebook: string;
  deleteNotebook: string;
  confirmDeleteNotebook: string;
  visibility: string;
  emptyNotes: string;
  createNote: string;
  noteTitle: string;
  untitled: string;
  deleteNote: string;
  confirmDeleteNote: string;
  save: string;
  saved: string;
  bold: string;
  italic: string;
  heading: string;
  bulletList: string;
  orderedList: string;
  undo: string;
  redo: string;
  editor: string;
  private: string;
  household: string;
  cancel: string;
  delete: string;
};

export function NotebookWorkspace({
  notebook,
  notes,
  selectedNoteId,
  labels,
}: {
  notebook: {
    id: string;
    title: string;
    visibility: "private" | "household";
    canEdit: boolean;
  };
  notes: { id: string; title: string; docJson: unknown }[];
  selectedNoteId: string | null;
  labels: WorkspaceLabels;
}) {
  const selected = notes.find((note) => note.id === selectedNoteId) ?? null;
  const [confirmNotebook, setConfirmNotebook] = useState(false);
  const [confirmNoteId, setConfirmNoteId] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/notes" className={`${glass.surface} px-4 py-2 text-sm font-semibold`}>
          {labels.back}
        </Link>
        {notebook.canEdit ? (
          <div className="flex flex-wrap items-center gap-2">
            <form action={renameNotebook} className="flex items-center gap-2">
              <input type="hidden" name="bookId" value={notebook.id} />
              <label className="sr-only" htmlFor="notebook-title">
                {labels.renameNotebook}
              </label>
              <input
                id="notebook-title"
                name="title"
                defaultValue={notebook.title}
                required
                maxLength={200}
                className="rounded-full border border-white/40 bg-white/50 px-4 py-2 text-sm"
              />
              <button
                type="submit"
                className={`${glass.surface} px-4 py-2 text-sm font-semibold`}
              >
                {labels.renameNotebook}
              </button>
            </form>
            <form action={updateNotebookVisibility}>
              <input type="hidden" name="bookId" value={notebook.id} />
              <label className="sr-only" htmlFor="notebook-visibility">
                {labels.visibility}
              </label>
              <select
                id="notebook-visibility"
                name="visibility"
                defaultValue={notebook.visibility}
                onChange={(event) => event.currentTarget.form?.requestSubmit()}
                className="rounded-full border border-white/40 bg-white/50 px-4 py-2 text-sm"
              >
                <option value="private">{labels.private}</option>
                <option value="household">{labels.household}</option>
              </select>
            </form>
            {confirmNotebook ? (
              <form action={deleteNotebook} className="flex items-center gap-2">
                <input type="hidden" name="bookId" value={notebook.id} />
                <span className="text-sm">{labels.confirmDeleteNotebook}</span>
                <button
                  type="submit"
                  className="rounded-full bg-red-700 px-4 py-2 text-sm font-semibold text-white"
                >
                  {labels.delete}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmNotebook(false)}
                  className={`${glass.surface} px-4 py-2 text-sm`}
                >
                  {labels.cancel}
                </button>
              </form>
            ) : (
              <button
                type="button"
                title={labels.deleteNotebook}
                aria-label={labels.deleteNotebook}
                onClick={() => setConfirmNotebook(true)}
                className={glass.tile}
              >
                <Trash2 size={18} />
              </button>
            )}
          </div>
        ) : (
          <h1 className="text-2xl font-semibold">{notebook.title}</h1>
        )}
      </div>

      {notebook.canEdit ? (
        <h1 className="text-2xl font-semibold">{notebook.title}</h1>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className={`${glass.pane} flex flex-col gap-3 p-4`}>
          {notebook.canEdit ? (
            <form action={createNote} className="flex flex-col gap-2">
              <input type="hidden" name="bookId" value={notebook.id} />
              <input type="hidden" name="title" value={labels.untitled} />
              <button
                type="submit"
                title={labels.createNote}
                aria-label={labels.createNote}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-white"
              >
                <FilePlus size={16} />
                {labels.createNote}
              </button>
            </form>
          ) : null}
          {notes.length === 0 ? (
            <p className="text-sm opacity-75">{labels.emptyNotes}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {notes.map((note) => (
                <li key={note.id} className="flex items-center gap-1">
                  <Link
                    href={`/notes/${notebook.id}?note=${note.id}`}
                    className={`min-w-0 flex-1 rounded-full px-3 py-2 text-sm ${
                      note.id === selected?.id ? "bg-white/50 font-semibold" : ""
                    }`}
                  >
                    {note.title}
                  </Link>
                  {notebook.canEdit ? (
                    confirmNoteId === note.id ? (
                      <form action={deleteNote} className="flex items-center gap-1">
                        <input type="hidden" name="noteId" value={note.id} />
                        <button
                          type="submit"
                          title={labels.confirmDeleteNote}
                          className="rounded-full bg-red-700 px-2 py-1 text-xs font-semibold text-white"
                        >
                          {labels.delete}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmNoteId(null)}
                          className="text-xs"
                        >
                          {labels.cancel}
                        </button>
                      </form>
                    ) : (
                      <button
                        type="button"
                        title={labels.deleteNote}
                        aria-label={labels.deleteNote}
                        onClick={() => setConfirmNoteId(note.id)}
                        className={glass.tile}
                      >
                        <Trash2 size={16} />
                      </button>
                    )
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </aside>
        {selected ? (
          <NoteEditor
            key={selected.id}
            noteId={selected.id}
            initialTitle={selected.title}
            initialDoc={selected.docJson}
            canEdit={notebook.canEdit}
            labels={labels}
          />
        ) : (
          <section className={`${glass.pane} grid min-h-64 place-items-center p-6 text-center`}>
            <p className="opacity-75">{labels.emptyNotes}</p>
          </section>
        )}
      </div>
    </div>
  );
}
