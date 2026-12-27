import { z } from "zod";

export const visibilitySchema = z.enum(["private", "household"]);

export const titleSchema = z.string().trim().min(1).max(200);

export const idSchema = z.string().uuid();

export const createNotebookSchema = z.object({
  title: titleSchema,
  visibility: visibilitySchema,
});

export const renameNotebookSchema = z.object({
  bookId: idSchema,
  title: titleSchema,
});

export const notebookIdSchema = z.object({
  bookId: idSchema,
});

export const visibilityUpdateSchema = z.object({
  bookId: idSchema,
  visibility: visibilitySchema,
});

export const createNoteSchema = z.object({
  bookId: idSchema,
  title: titleSchema,
});

export const saveNoteSchema = z.object({
  noteId: idSchema,
  title: titleSchema,
  docJson: z.string().min(2),
});

export const noteIdSchema = z.object({
  noteId: idSchema,
});

export function isNoteDoc(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseBookId(value: string): string | null {
  const parsed = idSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
