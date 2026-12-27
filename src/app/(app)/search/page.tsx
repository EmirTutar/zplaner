import { ilike, or } from "drizzle-orm";
import glass from "@/components/glass/glass.module.css";
import { db } from "@/db/client";
import { books, events } from "@/db/schema";
import { canReadContent } from "@/db/queries/access";
import { requireUser } from "@/modules/auth/session";
import { memberships } from "@/db/schema";
import { eq } from "drizzle-orm";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const user = await requireUser();
  const { q = "" } = await searchParams;
  const memberRows = await db
    .select()
    .from(memberships)
    .where(eq(memberships.householdId, user.householdId));
  const memberIds = memberRows.map((row) => row.userId);

  const bookRows = q
    ? await db
        .select()
        .from(books)
        .where(or(ilike(books.title, `%${q}%`)))
    : [];
  const eventRows = q
    ? await db
        .select()
        .from(events)
        .where(or(ilike(events.title, `%${q}%`)))
    : [];

  const visibleBooks = bookRows.filter((book) =>
    canReadContent({
      userId: user.id,
      ownerId: book.ownerId,
      visibility: book.visibility,
      memberIds,
    }),
  );
  const visibleEvents = eventRows.filter((event) =>
    canReadContent({
      userId: user.id,
      ownerId: event.ownerId,
      visibility: event.visibility,
      memberIds,
    }),
  );

  return (
    <section className={`${glass.pane} space-y-4 p-6`}>
      <h1 className="text-2xl font-semibold">Search</h1>
      <form className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search"
          className="flex-1 rounded-full px-4 py-2"
        />
        <button className="rounded-full bg-[var(--accent)] px-4 py-2 text-sm text-white">Search</button>
      </form>
      <ul className="space-y-2">
        {visibleBooks.map((book) => (
          <li key={book.id}>{book.title}</li>
        ))}
        {visibleEvents.map((event) => (
          <li key={event.id}>{event.title}</li>
        ))}
      </ul>
    </section>
  );
}
