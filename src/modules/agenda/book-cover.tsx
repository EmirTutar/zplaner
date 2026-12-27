import Link from "next/link";
import styles from "@/modules/agenda/agenda.module.css";
import type { AgendaBook } from "@/modules/agenda/queries";

export function BookCover({
  book,
  kindLabel,
  visibilityLabel,
  openLabel,
}: {
  book: AgendaBook;
  kindLabel: string;
  visibilityLabel: string;
  openLabel: string;
}) {
  return (
    <Link
      href={`/agenda/${book.id}`}
      className={styles.coverLink}
      aria-label={`${openLabel}: ${book.title}`}
      title={book.title}
    >
      <article className={styles.cover} data-cover={book.cover}>
        <span className={styles.ribbon} aria-hidden="true" />
        <h2 className={styles.coverTitle}>{book.title}</h2>
        <p className={styles.coverMeta}>
          {kindLabel}
          <br />
          {visibilityLabel}
        </p>
      </article>
    </Link>
  );
}
