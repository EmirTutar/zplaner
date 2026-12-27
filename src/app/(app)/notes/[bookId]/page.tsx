import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { requireUser } from "@/modules/auth/session";
import { NotebookWorkspace } from "@/modules/notes/notebook-workspace";
import { getNotebook, listNotes } from "@/modules/notes/queries";
import { parseBookId } from "@/modules/notes/schemas";

export default async function NotebookPage({
  params,
  searchParams,
}: {
  params: Promise<{ bookId: string }>;
  searchParams: Promise<{ note?: string }>;
}) {
  const user = await requireUser();
  const { bookId: rawId } = await params;
  const bookId = parseBookId(rawId);
  if (!bookId) {
    notFound();
  }
  const notebook = await getNotebook(user, bookId);
  const notes = await listNotes(user, bookId);
  if (!notebook || !notes) {
    notFound();
  }
  const query = await searchParams;
  const selected =
    notes.find((note) => note.id === query.note) ?? notes[0] ?? null;
  const t = await getTranslations("notes");
  const common = await getTranslations("common");

  return (
    <NotebookWorkspace
      notebook={{
        id: notebook.id,
        title: notebook.title,
        visibility: notebook.visibility,
        canEdit: notebook.canEdit,
      }}
      notes={notes.map((note) => ({
        id: note.id,
        title: note.title,
        docJson: note.docJson,
      }))}
      selectedNoteId={selected?.id ?? null}
      labels={{
        back: t("back"),
        renameNotebook: t("renameNotebook"),
        deleteNotebook: t("deleteNotebook"),
        confirmDeleteNotebook: t("confirmDeleteNotebook"),
        visibility: t("visibility"),
        emptyNotes: t("emptyNotes"),
        createNote: t("createNote"),
        noteTitle: t("noteTitle"),
        untitled: t("untitled"),
        deleteNote: t("deleteNote"),
        confirmDeleteNote: t("confirmDeleteNote"),
        save: t("save"),
        saved: t("saved"),
        bold: t("bold"),
        italic: t("italic"),
        heading: t("heading"),
        bulletList: t("bulletList"),
        orderedList: t("orderedList"),
        undo: t("undo"),
        redo: t("redo"),
        editor: t("editor"),
        addImage: t("addImage"),
        uploadTooLarge: t("uploadTooLarge"),
        uploadFailed: t("uploadFailed"),
        private: common("private"),
        household: common("household"),
        cancel: common("cancel"),
        delete: common("delete"),
      }}
    />
  );
}
