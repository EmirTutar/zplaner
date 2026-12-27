import type { Visibility } from "@/db/queries/access";
import type { BoardItemKind } from "@/modules/vision/items";
import type { BoardItemPayload } from "@/modules/vision/payload";

export type BoardRecord = {
  id: string;
  householdId: string;
  ownerId: string;
  visibility: Visibility;
  title: string;
};

export type BoardItemRecord = {
  id: string;
  boardId: string;
  kind: BoardItemKind;
  payload: BoardItemPayload;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
};
