import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { ArrowLeft } from "lucide-react";
import glass from "@/components/glass/glass.module.css";
import { requireUser } from "@/modules/auth/session";
import {
  createTimePage,
  createTopicPage,
  deletePage,
  updatePage,
} from "@/modules/agenda/actions";
import styles from "@/modules/agenda/agenda.module.css";
import { BookSettings } from "@/modules/agenda/book-settings";
import { dateKeyFromPageDate, formatAgendaDate, toDateKey } from "@/modules/agenda/dates";
import {
  getAgendaBook,
  listAgendaPages,
  listLinkedEvents,
} from "@/modules/agenda/queries";

export default async function AgendaBookPage({
  bookId,
  pageId,
}: {
  bookId: string;
  pageId?: string;
}) {
  const user = await requireUser();
  const book = await getAgendaBook(user.id, bookId);
  if (!book) {
    notFound();
  }

  const pages = await listAgendaPages(user.id, book.id);
  const events = await listLinkedEvents(user.id, book.id);
  const selected = pages.find((page) => page.id === pageId) ?? pages[0] ?? null;
  const t = await getTranslations("agenda");
  const common = await getTranslations("common");
  const todayKey = toDateKey(new Date(), user.timezone);

  return (
    <div className={`${styles.pageRise} space-y-5`}>
      <section className={styles.openBook} data-cover={book.cover}>
        <div className={styles.openHead}>
          <Link
            href="/agenda"
            className={glass.btnGlass}
            title={t("back")}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            {t("back")}
          </Link>
          <h1 className="mt-3 text-3xl">{book.title}</h1>
          <p className={styles.openMeta}>
            {book.kind === "time" ? t("kindTime") : t("kindTopic")}
            {" · "}
            {book.visibility === "private" ? common("private") : common("household")}
          </p>
        </div>

        <div className={styles.spread}>
          <aside className={styles.index}>
            <h2 className="text-sm font-semibold">{t("pages")}</h2>
            {pages.length === 0 ? (
              <p className="mt-2 text-sm">{t("emptyPages")}</p>
            ) : (
              <ul className={styles.pageList}>
                {pages.map((page) => {
                  const label =
                    book.kind === "time" && page.pageDate
                      ? formatAgendaDate(page.pageDate, user.locale, "UTC")
                      : page.title;
                  const active = selected?.id === page.id;
                  return (
                    <li key={page.id}>
                      <Link
                        href={`/agenda/${book.id}?page=${page.id}`}
                        className={styles.pageLink}
                        data-active={active ? "true" : "false"}
                        aria-current={active ? "page" : undefined}
                      >
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            {book.canEdit && book.kind === "time" ? (
              <form action={createTimePage} className="mt-4 space-y-2">
                <input type="hidden" name="bookId" value={book.id} />
                <label className="block text-sm">
                  {t("date")}
                  <input
                    type="date"
                    name="dateKey"
                    required
                    defaultValue={todayKey}
                    className={styles.field}
                  />
                </label>
                <button className={glass.btnPrimary} type="submit">
                  {t("addDatePage")}
                </button>
              </form>
            ) : null}

            {book.canEdit && book.kind === "topic" ? (
              <form action={createTopicPage} className="mt-4 space-y-2">
                <input type="hidden" name="bookId" value={book.id} />
                <label className="block text-sm">
                  {t("pageTitle")}
                  <input name="title" required maxLength={120} className={styles.field} />
                </label>
                <button className={glass.btnPrimary} type="submit">
                  {t("addNamedPage")}
                </button>
              </form>
            ) : null}
          </aside>

          <div className={styles.page}>
            {selected ? (
              <form action={updatePage} className="space-y-3">
                <input type="hidden" name="bookId" value={book.id} />
                <input type="hidden" name="pageId" value={selected.id} />
                {book.kind === "topic" ? (
                  <label className="block text-sm">
                    {t("pageTitle")}
                    <input
                      name="title"
                      required
                      maxLength={120}
                      defaultValue={selected.title}
                      readOnly={!book.canEdit}
                      className={styles.field}
                    />
                  </label>
                ) : (
                  <>
                    <input type="hidden" name="title" value={selected.title} />
                    <p className={styles.pageDate}>
                      {selected.pageDate
                        ? formatAgendaDate(selected.pageDate, user.locale, "UTC")
                        : selected.title}
                    </p>
                    {selected.pageDate ? (
                      <p className={styles.pageKey}>{dateKeyFromPageDate(selected.pageDate)}</p>
                    ) : null}
                  </>
                )}
                <label className="block text-sm">
                  {book.kind === "time" ? t("dailyNotes") : t("pageBody")}
                  <textarea
                    name="body"
                    defaultValue={selected.body}
                    readOnly={!book.canEdit}
                    className={styles.area}
                  />
                </label>
                {book.canEdit ? (
                  <button className={glass.btnPrimary} type="submit">
                    {common("save")}
                  </button>
                ) : null}
              </form>
            ) : (
              <p className="text-sm">{t("emptyPages")}</p>
            )}

            {book.canEdit && selected ? (
              <form action={deletePage} className="mt-3">
                <input type="hidden" name="bookId" value={book.id} />
                <input type="hidden" name="pageId" value={selected.id} />
                <button className={glass.btnDanger} type="submit">
                  {t("deletePage")}
                </button>
              </form>
            ) : null}
          </div>
        </div>
      </section>

      <section className={`${glass.pane} ${styles.events}`}>
        <h2 className="text-lg font-semibold">{t("linkedEvents")}</h2>
        {events.length === 0 ? (
          <p className="mt-2 text-sm" style={{ color: "var(--muted)" }}>
            {t("noEvents")}
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {events.map((event) => (
              <li key={event.id} className="text-sm">
                <span className="font-medium">{event.title}</span>
                <span style={{ color: "var(--muted)" }}>
                  {" · "}
                  {formatAgendaDate(event.startsAt, user.locale, user.timezone)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <BookSettings
        book={book}
        labels={{
          heading: t("renameTitle"),
          name: t("name"),
          visibility: t("visibility"),
          private: common("private"),
          household: common("household"),
          cover: t("cover"),
          covers: {
            teal: t("coverTeal"),
            sand: t("coverSand"),
            ink: t("coverInk"),
            rose: t("coverRose"),
          },
          save: common("save"),
          delete: t("delete"),
          deleteHint: t("deleteHint"),
        }}
      />
    </div>
  );
}
