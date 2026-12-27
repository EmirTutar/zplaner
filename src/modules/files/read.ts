import "server-only";

import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { canReadContent } from "@/db/queries/access";
import { boardItems, boards, books, files, memberships, notes } from "@/db/schema";

type FileReader = {
  id: string;
  householdId: string;
};

async function memberIdsFor(householdId: string): Promise<string[]> {
  const rows = await db
    .select({ userId: memberships.userId })
    .from(memberships)
    .where(eq(memberships.householdId, householdId));
  return rows.map((row) => row.userId);
}

function payloadHasFileId(payload: unknown, fileId: string): boolean {
  if (!payload || typeof payload !== "object") {
    return false;
  }
  return "fileId" in payload && payload.fileId === fileId;
}

function documentHasFileId(doc: unknown, fileId: string): boolean {
  return JSON.stringify(doc).includes(fileId);
}

export async function getReadableFile(user: FileReader, fileId: string) {
  const memberIds = await memberIdsFor(user.householdId);
  if (!memberIds.includes(user.id)) {
    return null;
  }

  const [file] = await db.select().from(files).where(eq(files.id, fileId)).limit(1);
  if (!file || file.householdId !== user.householdId) {
    return null;
  }

  if (file.ownerId === user.id) {
    return file;
  }

  const imageRows = await db
    .select({
      ownerId: boards.ownerId,
      visibility: boards.visibility,
      payloadJson: boardItems.payloadJson,
    })
    .from(boardItems)
    .innerJoin(boards, eq(boardItems.boardId, boards.id))
    .where(eq(boards.householdId, user.householdId));

  for (const row of imageRows) {
    if (
      payloadHasFileId(row.payloadJson, fileId) &&
      canReadContent({
        userId: user.id,
        ownerId: row.ownerId,
        visibility: row.visibility,
        memberIds,
      })
    ) {
      return file;
    }
  }

  const noteRows = await db
    .select({
      ownerId: books.ownerId,
      visibility: books.visibility,
      docJson: notes.docJson,
    })
    .from(notes)
    .innerJoin(books, eq(notes.bookId, books.id))
    .where(eq(books.householdId, user.householdId));

  for (const row of noteRows) {
    if (
      documentHasFileId(row.docJson, fileId) &&
      canReadContent({
        userId: user.id,
        ownerId: row.ownerId,
        visibility: row.visibility,
        memberIds,
      })
    ) {
      return file;
    }
  }

  return null;
}
