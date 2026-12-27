"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db/client";
import { bookPages, books } from "@/db/schema";
import { requireUser } from "@/modules/auth/session";
import { formatAgendaDate, pageDateFromDateKey } from "@/modules/agenda/dates";
import { findPageByDateKey, nextPageSort } from "@/modules/agenda/pages";
import {
  getAgendaBook,
  listAgendaPages,
  requireEditableAgendaBook,
} from "@/modules/agenda/queries";
import {
  bookIdSchema,
  createBookSchema,
  createTimePageSchema,
  createTopicPageSchema,
  pageIdSchema,
  updateBookSchema,
  updatePageSchema,
} from "@/modules/agenda/schemas";

function formString(formData: FormData, key: string) {
  return String(formData.get(key) ?? "");
}

function refreshAgenda(bookId?: string) {
  revalidatePath("/agenda");
  if (bookId) {
    revalidatePath(`/agenda/${bookId}`);
  }
}

export async function createBook(formData: FormData) {
  const user = await requireUser();
  const parsed = createBookSchema.parse({
    title: formString(formData, "title"),
    kind: formString(formData, "kind"),
    visibility: formString(formData, "visibility"),
    cover: formString(formData, "cover") || "teal",
  });

  const [book] = await db
    .insert(books)
    .values({
      householdId: user.householdId,
      ownerId: user.id,
      visibility: parsed.visibility,
      kind: parsed.kind,
      title: parsed.title,
      cover: parsed.cover,
    })
    .returning();

  refreshAgenda(book.id);
  redirect(`/agenda/${book.id}`);
}

export async function renameBook(formData: FormData) {
  const user = await requireUser();
  const parsed = updateBookSchema.parse({
    bookId: formString(formData, "bookId"),
    title: formString(formData, "title"),
    visibility: formString(formData, "visibility"),
    cover: formString(formData, "cover"),
  });
  const book = await requireEditableAgendaBook(user.id, parsed.bookId);
  if (!book) {
    notFound();
  }

  await db
    .update(books)
    .set({
      title: parsed.title,
      visibility: parsed.visibility,
      cover: parsed.cover,
    })
    .where(eq(books.id, book.id));

  refreshAgenda(book.id);
}

export async function deleteBook(formData: FormData) {
  const user = await requireUser();
  const parsed = bookIdSchema.parse({ bookId: formString(formData, "bookId") });
  const book = await requireEditableAgendaBook(user.id, parsed.bookId);
  if (!book) {
    notFound();
  }

  await db.delete(books).where(eq(books.id, book.id));
  refreshAgenda();
  redirect("/agenda");
}

export async function createTimePage(formData: FormData) {
  const user = await requireUser();
  const parsed = createTimePageSchema.parse({
    bookId: formString(formData, "bookId"),
    dateKey: formString(formData, "dateKey"),
  });
  const book = await requireEditableAgendaBook(user.id, parsed.bookId);
  if (!book || book.kind !== "time") {
    notFound();
  }

  const pages = await listAgendaPages(user.id, book.id);
  const existing = findPageByDateKey(pages, parsed.dateKey);
  if (existing) {
    redirect(`/agenda/${book.id}?page=${existing.id}`);
  }

  const pageDate = pageDateFromDateKey(parsed.dateKey);
  const [page] = await db
    .insert(bookPages)
    .values({
      bookId: book.id,
      title: formatAgendaDate(pageDate, user.locale, "UTC"),
      body: "",
      pageDate,
      sort: nextPageSort(pages),
    })
    .returning();

  refreshAgenda(book.id);
  redirect(`/agenda/${book.id}?page=${page.id}`);
}

export async function createTopicPage(formData: FormData) {
  const user = await requireUser();
  const parsed = createTopicPageSchema.parse({
    bookId: formString(formData, "bookId"),
    title: formString(formData, "title"),
  });
  const book = await requireEditableAgendaBook(user.id, parsed.bookId);
  if (!book || book.kind !== "topic") {
    notFound();
  }

  const pages = await listAgendaPages(user.id, book.id);
  const [page] = await db
    .insert(bookPages)
    .values({
      bookId: book.id,
      title: parsed.title,
      body: "",
      pageDate: null,
      sort: nextPageSort(pages),
    })
    .returning();

  refreshAgenda(book.id);
  redirect(`/agenda/${book.id}?page=${page.id}`);
}

export async function updatePage(formData: FormData) {
  const user = await requireUser();
  const parsed = updatePageSchema.parse({
    bookId: formString(formData, "bookId"),
    pageId: formString(formData, "pageId"),
    title: formString(formData, "title"),
    body: formString(formData, "body"),
  });
  const book = await requireEditableAgendaBook(user.id, parsed.bookId);
  if (!book) {
    notFound();
  }

  const pages = await listAgendaPages(user.id, book.id);
  const page = pages.find((item) => item.id === parsed.pageId);
  if (!page) {
    notFound();
  }

  const title =
    book.kind === "time" && page.pageDate
      ? formatAgendaDate(page.pageDate, user.locale, "UTC")
      : parsed.title;

  await db
    .update(bookPages)
    .set({
      title,
      body: parsed.body,
    })
    .where(eq(bookPages.id, page.id));

  refreshAgenda(book.id);
}

export async function deletePage(formData: FormData) {
  const user = await requireUser();
  const parsed = pageIdSchema.parse({
    bookId: formString(formData, "bookId"),
    pageId: formString(formData, "pageId"),
  });
  const book = await requireEditableAgendaBook(user.id, parsed.bookId);
  if (!book) {
    notFound();
  }

  const readable = await getAgendaBook(user.id, book.id);
  if (!readable) {
    notFound();
  }

  const pages = await listAgendaPages(user.id, book.id);
  const page = pages.find((item) => item.id === parsed.pageId);
  if (!page) {
    notFound();
  }

  await db.delete(bookPages).where(eq(bookPages.id, page.id));
  refreshAgenda(book.id);
  redirect(`/agenda/${book.id}`);
}
