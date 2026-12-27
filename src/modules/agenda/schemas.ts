import { z } from "zod";
import { agendaBookCovers } from "@/modules/agenda/covers";
import { agendaBookKinds } from "@/modules/agenda/kinds";
import { isDateKey } from "@/modules/agenda/dates";

const titleSchema = z.string().trim().min(1).max(120);
const visibilitySchema = z.enum(["private", "household"]);

export const createBookSchema = z.object({
  title: titleSchema,
  kind: z.enum(agendaBookKinds),
  visibility: visibilitySchema,
  cover: z.enum(agendaBookCovers).default("teal"),
});

export const updateBookSchema = z.object({
  bookId: z.string().uuid(),
  title: titleSchema,
  visibility: visibilitySchema,
  cover: z.enum(agendaBookCovers),
});

export const bookIdSchema = z.object({
  bookId: z.string().uuid(),
});

export const createTimePageSchema = z.object({
  bookId: z.string().uuid(),
  dateKey: z.string().refine(isDateKey),
});

export const createTopicPageSchema = z.object({
  bookId: z.string().uuid(),
  title: titleSchema,
});

export const updatePageSchema = z.object({
  bookId: z.string().uuid(),
  pageId: z.string().uuid(),
  title: titleSchema,
  body: z.string().max(20_000),
});

export const pageIdSchema = z.object({
  bookId: z.string().uuid(),
  pageId: z.string().uuid(),
});
