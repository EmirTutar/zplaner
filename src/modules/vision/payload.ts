import { z } from "zod";
import { boardItemKinds, type BoardItemKind } from "@/modules/vision/items";

export const visibilitySchema = z.enum(["private", "household"]);
export const boardItemKindSchema = z.enum(boardItemKinds);

export const imagePayloadSchema = z.object({
  fileId: z.string().uuid(),
});

export const quotePayloadSchema = z.object({
  text: z.string().trim().min(1).max(500),
  source: z.string().trim().max(120).optional(),
});

export const goalPayloadSchema = z.object({
  text: z.string().trim().min(1).max(200),
  done: z.boolean(),
});

export const colorPayloadSchema = z.object({
  hex: z.string().regex(/^#[0-9a-fA-F]{6}$/),
});

export type ImagePayload = z.infer<typeof imagePayloadSchema>;
export type QuotePayload = z.infer<typeof quotePayloadSchema>;
export type GoalPayload = z.infer<typeof goalPayloadSchema>;
export type ColorPayload = z.infer<typeof colorPayloadSchema>;

export type BoardItemPayload =
  | ImagePayload
  | QuotePayload
  | GoalPayload
  | ColorPayload;

export function parseItemPayload(kind: BoardItemKind, payload: unknown): BoardItemPayload {
  switch (kind) {
    case "image":
      return imagePayloadSchema.parse(payload);
    case "quote":
      return quotePayloadSchema.parse(payload);
    case "goal":
      return goalPayloadSchema.parse(payload);
    case "color":
      return colorPayloadSchema.parse(payload);
  }
}

export function defaultPayload(kind: BoardItemKind): BoardItemPayload | null {
  switch (kind) {
    case "image":
      return null;
    case "quote":
      return { text: "A line to keep", source: "" };
    case "goal":
      return { text: "A goal", done: false };
    case "color":
      return { hex: "#0f6e62" };
  }
}
