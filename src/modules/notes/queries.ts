import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { canEditContent, canReadContent, type Visibility } from "@/db/queries/access";
import { books, memberships, notes } from "@/db/schema";

export type NotesUser = {
  id: string;
  householdId: string;
};

export type NotebookSummary = {
  id: string;
  title: string;
  visibility: Visibility;
  ownerId: string;
  canEdit: boolean;
};

export type NoteRecord = {
  id: string;
  bookId: string;
  title: string;
  docJson: unknown;
  updatedAt: Date;
};

async function memberIdsFor(householdId: string): Promise<string[]> {
  const rows = await db
    .select({ userId: memberships.userId })
    .from(memberships)
    .where(eq(memberships.householdId, householdId));
  return rows.map((row) => row.userId);
}

function accessInput(
  user: NotesUser,
  ownerId: string,
  visibility: Visibility,
  memberIds: string[],
) {
  return {
    userId: user.id,
    ownerId,
    visibility,
    memberIds,
  };
}

export async function listNotebooks(user: NotesUser): Promise<NotebookSummary[]> {
  const memberIds = await memberIdsFor(user.householdId);
  const rows = await db
    .select()
    .from(books)
    .where(and(eq(books.householdId, user.householdId), eq(books.kind, "notes")))
    .orderBy(desc(books.createdAt));

  return rows
    .filter((book) =>
      canReadContent(accessInput(user, book.ownerId, book.visibility, memberIds)),
    )
    .map((book) => ({
      id: book.id,
      title: book.title,
      visibility: book.visibility,
      ownerId: book.ownerId,
      canEdit: canEditContent(
        accessInput(user, book.ownerId, book.visibility, memberIds),
      ),
    }));
}

export async function getNotebook(
  user: NotesUser,
  bookId: string,
): Promise<(NotebookSummary & { memberIds: string[] }) | null> {
  const [book] = await db
    .select()
    .from(books)
    .where(
      and(
        eq(books.id, bookId),
        eq(books.householdId, user.householdId),
        eq(books.kind, "notes"),
      ),
    )
    .limit(1);
  if (!book) {
    return null;
  }
  const memberIds = await memberIdsFor(user.householdId);
  if (!canReadContent(accessInput(user, book.ownerId, book.visibility, memberIds))) {
    return null;
  }
  return {
    id: book.id,
    title: book.title,
    visibility: book.visibility,
    ownerId: book.ownerId,
    canEdit: canEditContent(
      accessInput(user, book.ownerId, book.visibility, memberIds),
    ),
    memberIds,
  };
}

export async function listNotes(
  user: NotesUser,
  bookId: string,
): Promise<NoteRecord[] | null> {
  const notebook = await getNotebook(user, bookId);
  if (!notebook) {
    return null;
  }
  const rows = await db
    .select()
    .from(notes)
    .where(eq(notes.bookId, bookId))
    .orderBy(desc(notes.updatedAt));
  return rows.map((row) => ({
    id: row.id,
    bookId: row.bookId,
    title: row.title,
    docJson: row.docJson,
    updatedAt: row.updatedAt,
  }));
}

export async function getNoteForEdit(
  user: NotesUser,
  noteId: string,
): Promise<{ note: NoteRecord; notebook: NotebookSummary } | null> {
  const [row] = await db.select().from(notes).where(eq(notes.id, noteId)).limit(1);
  if (!row) {
    return null;
  }
  const notebook = await getNotebook(user, row.bookId);
  if (!notebook || !notebook.canEdit) {
    return null;
  }
  return {
    notebook,
    note: {
      id: row.id,
      bookId: row.bookId,
      title: row.title,
      docJson: row.docJson,
      updatedAt: row.updatedAt,
    },
  };
}
