"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db/client";
import { boardItems, boards } from "@/db/schema";
import { requireUser } from "@/modules/auth/session";
import {
  boardItemKindSchema,
  colorPayloadSchema,
  defaultPayload,
  goalPayloadSchema,
  parseItemPayload,
  quotePayloadSchema,
  visibilitySchema,
} from "@/modules/vision/payload";
import { clampItemBox, defaultItemSize, type BoardItemKind } from "@/modules/vision/items";
import { getEditableBoard, listBoardItems } from "@/modules/vision/queries";

const titleSchema = z.string().trim().min(1).max(80);
const idSchema = z.string().uuid();

function refreshBoard(boardId?: string) {
  revalidatePath("/vision");
  if (boardId) {
    revalidatePath(`/vision/${boardId}`);
  }
}

export async function createBoard(formData: FormData) {
  const user = await requireUser();
  const title = titleSchema.parse(String(formData.get("title") ?? ""));
  const visibility = visibilitySchema.parse(String(formData.get("visibility") ?? "private"));
  const [board] = await db
    .insert(boards)
    .values({
      householdId: user.householdId,
      ownerId: user.id,
      visibility,
      title,
    })
    .returning({ id: boards.id });
  refreshBoard(board.id);
  redirect(`/vision/${board.id}`);
}

export async function renameBoard(formData: FormData) {
  const user = await requireUser();
  const boardId = idSchema.parse(String(formData.get("boardId") ?? ""));
  const title = titleSchema.parse(String(formData.get("title") ?? ""));
  const board = await getEditableBoard(user, boardId);
  if (!board) {
    throw new Error("Board not found");
  }
  await db.update(boards).set({ title }).where(eq(boards.id, board.id));
  refreshBoard(board.id);
}

export async function setBoardVisibility(formData: FormData) {
  const user = await requireUser();
  const boardId = idSchema.parse(String(formData.get("boardId") ?? ""));
  const visibility = visibilitySchema.parse(String(formData.get("visibility") ?? ""));
  const board = await getEditableBoard(user, boardId);
  if (!board) {
    throw new Error("Board not found");
  }
  await db.update(boards).set({ visibility }).where(eq(boards.id, board.id));
  refreshBoard(board.id);
}

export async function deleteBoard(formData: FormData) {
  const user = await requireUser();
  const boardId = idSchema.parse(String(formData.get("boardId") ?? ""));
  const board = await getEditableBoard(user, boardId);
  if (!board) {
    throw new Error("Board not found");
  }
  await db.delete(boards).where(eq(boards.id, board.id));
  refreshBoard();
  redirect("/vision");
}

export async function createBoardItem(input: {
  boardId: string;
  kind: BoardItemKind;
  payload?: unknown;
}) {
  const user = await requireUser();
  const boardId = idSchema.parse(input.boardId);
  const kind = boardItemKindSchema.parse(input.kind);
  const board = await getEditableBoard(user, boardId);
  if (!board) {
    throw new Error("Board not found");
  }
  const payload = parseItemPayload(kind, input.payload ?? defaultPayload(kind));
  const existing = await listBoardItems(user, board.id);
  const size = defaultItemSize[kind];
  const box = clampItemBox({
    x: 32 + (existing.length % 3) * 220,
    y: 32 + Math.floor(existing.length / 3) * 160,
    w: size.w,
    h: size.h,
  });
  const maxZ = existing.reduce((max, item) => Math.max(max, item.z), 0);
  const [item] = await db
    .insert(boardItems)
    .values({
      boardId: board.id,
      kind,
      payloadJson: payload,
      x: box.x,
      y: box.y,
      w: box.w,
      h: box.h,
      z: maxZ + 1,
    })
    .returning();
  refreshBoard(board.id);
  return item.id;
}

export async function updateBoardItemBox(input: {
  boardId: string;
  itemId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}) {
  const user = await requireUser();
  const boardId = idSchema.parse(input.boardId);
  const itemId = idSchema.parse(input.itemId);
  const board = await getEditableBoard(user, boardId);
  if (!board) {
    throw new Error("Board not found");
  }
  const box = clampItemBox(input);
  const layer = z.number().int().parse(input.z);
  await db
    .update(boardItems)
    .set({ x: box.x, y: box.y, w: box.w, h: box.h, z: layer })
    .where(and(eq(boardItems.id, itemId), eq(boardItems.boardId, board.id)));
  refreshBoard(board.id);
}

export async function updateBoardItemPayload(input: {
  boardId: string;
  itemId: string;
  payload: unknown;
}) {
  const user = await requireUser();
  const boardId = idSchema.parse(input.boardId);
  const itemId = idSchema.parse(input.itemId);
  const board = await getEditableBoard(user, boardId);
  if (!board) {
    throw new Error("Board not found");
  }
  const [item] = await db
    .select()
    .from(boardItems)
    .where(and(eq(boardItems.id, itemId), eq(boardItems.boardId, board.id)))
    .limit(1);
  if (!item) {
    throw new Error("Item not found");
  }
  const payload = parseItemPayload(item.kind, input.payload);
  if (item.kind === "quote") {
    quotePayloadSchema.parse(payload);
  }
  if (item.kind === "goal") {
    goalPayloadSchema.parse(payload);
  }
  if (item.kind === "color") {
    colorPayloadSchema.parse(payload);
  }
  await db
    .update(boardItems)
    .set({ payloadJson: payload })
    .where(eq(boardItems.id, item.id));
  refreshBoard(board.id);
}

export async function deleteBoardItem(input: { boardId: string; itemId: string }) {
  const user = await requireUser();
  const boardId = idSchema.parse(input.boardId);
  const itemId = idSchema.parse(input.itemId);
  const board = await getEditableBoard(user, boardId);
  if (!board) {
    throw new Error("Board not found");
  }
  await db
    .delete(boardItems)
    .where(and(eq(boardItems.id, itemId), eq(boardItems.boardId, board.id)));
  refreshBoard(board.id);
}

export async function bringBoardItemForward(input: { boardId: string; itemId: string }) {
  const user = await requireUser();
  const boardId = idSchema.parse(input.boardId);
  const itemId = idSchema.parse(input.itemId);
  const board = await getEditableBoard(user, boardId);
  if (!board) {
    throw new Error("Board not found");
  }
  const items = await listBoardItems(user, board.id);
  const current = items.find((item) => item.id === itemId);
  if (!current) {
    throw new Error("Item not found");
  }
  const maxZ = items.reduce((max, item) => Math.max(max, item.z), 0);
  if (current.z >= maxZ) {
    return;
  }
  await db
    .update(boardItems)
    .set({ z: maxZ + 1 })
    .where(and(eq(boardItems.id, itemId), eq(boardItems.boardId, board.id)));
  refreshBoard(board.id);
}

export async function sendBoardItemBackward(input: { boardId: string; itemId: string }) {
  const user = await requireUser();
  const boardId = idSchema.parse(input.boardId);
  const itemId = idSchema.parse(input.itemId);
  const board = await getEditableBoard(user, boardId);
  if (!board) {
    throw new Error("Board not found");
  }
  const items = await listBoardItems(user, board.id);
  const current = items.find((item) => item.id === itemId);
  if (!current) {
    throw new Error("Item not found");
  }
  const minZ = items.reduce((min, item) => Math.min(min, item.z), current.z);
  if (current.z <= minZ) {
    return;
  }
  await db
    .update(boardItems)
    .set({ z: minZ - 1 })
    .where(and(eq(boardItems.id, itemId), eq(boardItems.boardId, board.id)));
  refreshBoard(board.id);
}
