import "server-only";

import { and, eq } from "drizzle-orm";
import { db } from "@/db/client";
import { canEditContent, canReadContent } from "@/db/queries/access";
import { boardItems, boards, memberships } from "@/db/schema";
import { parseItemPayload } from "@/modules/vision/payload";
import type { BoardItemRecord, BoardRecord } from "@/modules/vision/types";

export type VisionUser = {
  id: string;
  householdId: string;
};

export type { BoardItemRecord, BoardRecord };

async function memberIdsFor(householdId: string): Promise<string[]> {
  const rows = await db
    .select({ userId: memberships.userId })
    .from(memberships)
    .where(eq(memberships.householdId, householdId));
  return rows.map((row) => row.userId);
}

function accessInput(user: VisionUser, board: BoardRecord, memberIds: string[]) {
  return {
    userId: user.id,
    ownerId: board.ownerId,
    visibility: board.visibility,
    memberIds,
  };
}

export async function listVisibleBoards(user: VisionUser): Promise<BoardRecord[]> {
  const memberIds = await memberIdsFor(user.householdId);
  if (!memberIds.includes(user.id)) {
    return [];
  }
  const rows = await db
    .select()
    .from(boards)
    .where(eq(boards.householdId, user.householdId));
  return rows.filter((board) =>
    canReadContent(accessInput(user, board, memberIds)),
  );
}

export async function getReadableBoard(
  user: VisionUser,
  boardId: string,
): Promise<BoardRecord | null> {
  const memberIds = await memberIdsFor(user.householdId);
  const [board] = await db
    .select()
    .from(boards)
    .where(and(eq(boards.id, boardId), eq(boards.householdId, user.householdId)))
    .limit(1);
  if (!board || !canReadContent(accessInput(user, board, memberIds))) {
    return null;
  }
  return board;
}

export async function getEditableBoard(
  user: VisionUser,
  boardId: string,
): Promise<BoardRecord | null> {
  const memberIds = await memberIdsFor(user.householdId);
  const [board] = await db
    .select()
    .from(boards)
    .where(and(eq(boards.id, boardId), eq(boards.householdId, user.householdId)))
    .limit(1);
  if (!board || !canEditContent(accessInput(user, board, memberIds))) {
    return null;
  }
  return board;
}

export async function listBoardItems(
  user: VisionUser,
  boardId: string,
): Promise<BoardItemRecord[]> {
  const board = await getReadableBoard(user, boardId);
  if (!board) {
    return [];
  }
  const rows = await db
    .select()
    .from(boardItems)
    .where(eq(boardItems.boardId, board.id));
  return rows.map((row) => ({
    id: row.id,
    boardId: row.boardId,
    kind: row.kind,
    payload: parseItemPayload(row.kind, row.payloadJson),
    x: row.x,
    y: row.y,
    w: row.w,
    h: row.h,
    z: row.z,
  }));
}
