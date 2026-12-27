import Link from "next/link";
import { eq } from "drizzle-orm";
import { getTranslations } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";
import { db } from "@/db/client";
import { canReadContent } from "@/db/queries/access";
import { boardItems, boards, books, events, memberships, notes } from "@/db/schema";
import { requireUser } from "@/modules/auth/session";
import { extractPlainText } from "@/modules/notes/plain-text";
import { boardItemSearchText } from "@/modules/search/board-text";
import { matchesQuery } from "@/modules/search/match";
import styles from "@/modules/search/search.module.css";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUser();
  const t = await getTranslations("searchPage");
  const { q = "" } = await searchParams;
  const memberRows = await db
    .select()
    .from(memberships)
    .where(eq(memberships.householdId, user.householdId));
  const memberIds = memberRows.map((row) => row.userId);

  const bookRows = q
    ? (await db.select().from(books).where(eq(books.householdId, user.householdId))).filter(
        (book) =>
          canReadContent({
            userId: user.id,
            ownerId: book.ownerId,
            visibility: book.visibility,
            memberIds,
          }) && matchesQuery(book.title, q),
      )
    : [];

  const eventRows = q
    ? (await db.select().from(events).where(eq(events.householdId, user.householdId))).filter(
        (event) =>
          canReadContent({
            userId: user.id,
            ownerId: event.ownerId,
            visibility: event.visibility,
            memberIds,
          }) && matchesQuery(`${event.title} ${event.notes}`, q),
      )
    : [];

  const readableBoards = q
    ? (await db.select().from(boards).where(eq(boards.householdId, user.householdId))).filter(
        (board) =>
          canReadContent({
            userId: user.id,
            ownerId: board.ownerId,
            visibility: board.visibility,
            memberIds,
          }),
      )
    : [];
  const boardRows = readableBoards.filter((board) => matchesQuery(board.title, q));
  const boardItemHits: { id: string; title: string; href: string }[] = [];
  if (q) {
    for (const board of readableBoards) {
      const items = await db.select().from(boardItems).where(eq(boardItems.boardId, board.id));
      for (const item of items) {
        const text = boardItemSearchText(item.kind, item.payloadJson);
        if (matchesQuery(text, q)) {
          boardItemHits.push({
            id: item.id,
            title: text,
            href: `/vision/${board.id}`,
          });
        }
      }
    }
  }

  const readableNotebooks = bookRows.filter((book) => book.kind === "notes");
  const noteHits = [];
  if (q) {
    const notebooks = (
      await db.select().from(books).where(eq(books.householdId, user.householdId))
    ).filter(
      (book) =>
        book.kind === "notes" &&
        canReadContent({
          userId: user.id,
          ownerId: book.ownerId,
          visibility: book.visibility,
          memberIds,
        }),
    );
    for (const notebook of notebooks) {
      const noteRows = await db.select().from(notes).where(eq(notes.bookId, notebook.id));
      for (const note of noteRows) {
        const haystack = `${note.title} ${extractPlainText(note.docJson)}`;
        if (matchesQuery(haystack, q)) {
          noteHits.push({ id: note.id, title: note.title, href: `/notes/${notebook.id}` });
        }
      }
    }
  }

  const results = [
    ...bookRows
      .filter((book) => book.kind !== "notes")
      .map((book) => ({ id: book.id, title: book.title, href: `/agenda/${book.id}` })),
    ...readableNotebooks.map((book) => ({
      id: book.id,
      title: book.title,
      href: `/notes/${book.id}`,
    })),
    ...noteHits,
    ...eventRows.map((event) => ({ id: event.id, title: event.title, href: "/calendar" })),
    ...boardRows.map((board) => ({
      id: board.id,
      title: board.title,
      href: `/vision/${board.id}`,
    })),
    ...boardItemHits,
  ];

  return (
    <section className={`${glass.pane} space-y-4 p-6`}>
      <h1 className="text-3xl">{t("title")}</h1>
      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder={t("placeholder")}
          className="flex-1 rounded-full px-4 py-2"
        />
        <button className={glass.btnPrimary} type="submit">
          {t("title")}
        </button>
      </form>
      {q && results.length === 0 ? <p className="opacity-70">{t("empty")}</p> : null}
      <ul className="space-y-2">
        {results.map((result, index) => (
          <li key={`${result.href}:${result.id}`}>
            <Link href={result.href} className={styles.result} data-hue={String(index % 5)}>
              {result.title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
