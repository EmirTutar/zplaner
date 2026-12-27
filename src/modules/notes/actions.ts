"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db/client";
import { books, notes } from "@/db/schema";
import { requireUser } from "@/modules/auth/session";
import { emptyNoteDoc } from "@/modules/notes/empty-doc";
import { getNoteForEdit, getNotebook } from "@/modules/notes/queries";
import {
  createNoteSchema,
  createNotebookSchema,
  isNoteDoc,
  noteIdSchema,
  notebookIdSchema,
  renameNotebookSchema,
  saveNoteSchema,
  visibilityUpdateSchema,
} from "@/modules/notes/schemas";

function refreshNotebook(bookId: string) {
  revalidatePath("/notes");
  revalidatePath(`/notes/${bookId}`);
}

export async function createNotebook(formData: FormData) {
  const user = await requireUser();
  const parsed = createNotebookSchema.safeParse({
    title: formData.get("title"),
    visibility: formData.get("visibility") ?? "private",
  });
  if (!parsed.success) {
    throw new Error("Invalid notebook");
  }
  const [book] = await db
    .insert(books)
    .values({
      householdId: user.householdId,
      ownerId: user.id,
      visibility: parsed.data.visibility,
      kind: "notes",
      title: parsed.data.title,
    })
    .returning();
  refreshNotebook(book.id);
  redirect(`/notes/${book.id}`);
}

export async function renameNotebook(formData: FormData) {
  const user = await requireUser();
  const parsed = renameNotebookSchema.safeParse({
    bookId: formData.get("bookId"),
    title: formData.get("title"),
  });
  if (!parsed.success) {
    throw new Error("Invalid notebook");
  }
  const notebook = await getNotebook(user, parsed.data.bookId);
  if (!notebook || !notebook.canEdit) {
    notFound();
  }
  await db
    .update(books)
    .set({ title: parsed.data.title })
    .where(eq(books.id, notebook.id));
  refreshNotebook(notebook.id);
}

export async function updateNotebookVisibility(formData: FormData) {
  const user = await requireUser();
  const parsed = visibilityUpdateSchema.safeParse({
    bookId: formData.get("bookId"),
    visibility: formData.get("visibility"),
  });
  if (!parsed.success) {
    throw new Error("Invalid notebook");
  }
  const notebook = await getNotebook(user, parsed.data.bookId);
  if (!notebook || !notebook.canEdit) {
    notFound();
  }
  await db
    .update(books)
    .set({ visibility: parsed.data.visibility })
    .where(eq(books.id, notebook.id));
  refreshNotebook(notebook.id);
}

export async function deleteNotebook(formData: FormData) {
  const user = await requireUser();
  const parsed = notebookIdSchema.safeParse({
    bookId: formData.get("bookId"),
  });
  if (!parsed.success) {
    notFound();
  }
  const notebook = await getNotebook(user, parsed.data.bookId);
  if (!notebook || !notebook.canEdit) {
    notFound();
  }
  await db.delete(books).where(eq(books.id, notebook.id));
  revalidatePath("/notes");
  redirect("/notes");
}

export async function createNote(formData: FormData) {
  const user = await requireUser();
  const parsed = createNoteSchema.safeParse({
    bookId: formData.get("bookId"),
    title: formData.get("title"),
  });
  if (!parsed.success) {
    throw new Error("Invalid note");
  }
  const notebook = await getNotebook(user, parsed.data.bookId);
  if (!notebook || !notebook.canEdit) {
    notFound();
  }
  const [note] = await db
    .insert(notes)
    .values({
      bookId: notebook.id,
      title: parsed.data.title,
      docJson: emptyNoteDoc,
    })
    .returning();
  refreshNotebook(notebook.id);
  redirect(`/notes/${notebook.id}?note=${note.id}`);
}

export async function saveNote(input: {
  noteId: string;
  title: string;
  docJson: string;
}) {
  const user = await requireUser();
  const parsed = saveNoteSchema.safeParse(input);
  if (!parsed.success) {
    throw new Error("Invalid note");
  }
  let docJson: unknown;
  try {
    docJson = JSON.parse(parsed.data.docJson) as unknown;
  } catch {
    throw new Error("Invalid note");
  }
  if (!isNoteDoc(docJson)) {
    throw new Error("Invalid note");
  }
  const loaded = await getNoteForEdit(user, parsed.data.noteId);
  if (!loaded) {
    notFound();
  }
  await db
    .update(notes)
    .set({
      title: parsed.data.title,
      docJson,
      updatedAt: new Date(),
    })
    .where(eq(notes.id, loaded.note.id));
  refreshNotebook(loaded.note.bookId);
}

export async function deleteNote(formData: FormData) {
  const user = await requireUser();
  const parsed = noteIdSchema.safeParse({
    noteId: formData.get("noteId"),
  });
  if (!parsed.success) {
    notFound();
  }
  const loaded = await getNoteForEdit(user, parsed.data.noteId);
  if (!loaded) {
    notFound();
  }
  await db.delete(notes).where(eq(notes.id, loaded.note.id));
  refreshNotebook(loaded.note.bookId);
  redirect(`/notes/${loaded.note.bookId}`);
}
