import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import { canEditContent, canReadContent, type Visibility } from "@/db/queries/access";
import { bookPages, books, events, memberships } from "@/db/schema";
import { isAgendaBookCover } from "@/modules/agenda/covers";
import { isAgendaBookKind, type AgendaBookKind } from "@/modules/agenda/kinds";
import { sortAgendaPages } from "@/modules/agenda/pages";
import { booksForAgendaShelf } from "@/modules/agenda/shelf-books";

export type AgendaBook = {
  id: string;
  householdId: string;
  ownerId: string;
  visibility: Visibility;
  kind: AgendaBookKind;
  title: string;
  cover: string;
  createdAt: Date;
  canEdit: boolean;
};

export type AgendaPage = {
  id: string;
  bookId: string;
  title: string;
  body: string;
  pageDate: Date | null;
  sort: number;
};

export type AgendaLinkedEvent = {
  id: string;
  title: string;
  startsAt: Date;
  endsAt: Date;
  allDay: boolean;
};

async function householdContext(userId: string) {
  const [membership] = await db
    .select()
    .from(memberships)
    .where(eq(memberships.userId, userId))
    .limit(1);
  if (!membership) {
    return null;
  }
  const members = await db
    .select({ userId: memberships.userId })
    .from(memberships)
    .where(eq(memberships.householdId, membership.householdId));
  return {
    householdId: membership.householdId,
    memberIds: members.map((member) => member.userId),
  };
}

function toAgendaBook(
  row: typeof books.$inferSelect,
  userId: string,
  memberIds: string[],
): AgendaBook | null {
  if (!isAgendaBookKind(row.kind)) {
    return null;
  }
  const access = {
    userId,
    ownerId: row.ownerId,
    visibility: row.visibility,
    memberIds,
  };
  if (!canReadContent(access)) {
    return null;
  }
  return {
    id: row.id,
    householdId: row.householdId,
    ownerId: row.ownerId,
    visibility: row.visibility,
    kind: row.kind,
    title: row.title,
    cover: isAgendaBookCover(row.cover) ? row.cover : "teal",
    createdAt: row.createdAt,
    canEdit: canEditContent(access),
  };
}

export async function listAgendaBooks(userId: string): Promise<AgendaBook[]> {
  const context = await householdContext(userId);
  if (!context) {
    return [];
  }
  const rows = await db
    .select()
    .from(books)
    .where(
      and(
        eq(books.householdId, context.householdId),
        inArray(books.kind, ["time", "topic"]),
      ),
    );
  return booksForAgendaShelf(rows, userId, context.memberIds)
    .map((row) => toAgendaBook(row, userId, context.memberIds))
    .filter((book): book is AgendaBook => book !== null);
}

export async function getAgendaBook(
  userId: string,
  bookId: string,
): Promise<AgendaBook | null> {
  const context = await householdContext(userId);
  if (!context) {
    return null;
  }
  const [row] = await db.select().from(books).where(eq(books.id, bookId)).limit(1);
  if (!row || row.householdId !== context.householdId) {
    return null;
  }
  return toAgendaBook(row, userId, context.memberIds);
}

export async function listAgendaPages(
  userId: string,
  bookId: string,
): Promise<AgendaPage[]> {
  const book = await getAgendaBook(userId, bookId);
  if (!book) {
    return [];
  }
  const rows = await db.select().from(bookPages).where(eq(bookPages.bookId, bookId));
  return sortAgendaPages(book.kind, rows).map((row) => ({
    id: row.id,
    bookId: row.bookId,
    title: row.title,
    body: row.body,
    pageDate: row.pageDate,
    sort: row.sort,
  }));
}

export async function listLinkedEvents(
  userId: string,
  bookId: string,
): Promise<AgendaLinkedEvent[]> {
  const book = await getAgendaBook(userId, bookId);
  if (!book) {
    return [];
  }
  const context = await householdContext(userId);
  if (!context) {
    return [];
  }
  const rows = await db.select().from(events).where(eq(events.bookId, bookId));
  return rows
    .filter(
      (row) =>
        row.householdId === context.householdId &&
        canReadContent({
          userId,
          ownerId: row.ownerId,
          visibility: row.visibility,
          memberIds: context.memberIds,
        }),
    )
    .sort((left, right) => left.startsAt.getTime() - right.startsAt.getTime())
    .map((row) => ({
      id: row.id,
      title: row.title,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      allDay: row.allDay,
    }));
}

export async function requireEditableAgendaBook(userId: string, bookId: string) {
  const book = await getAgendaBook(userId, bookId);
  if (!book || !book.canEdit) {
    return null;
  }
  return book;
}
