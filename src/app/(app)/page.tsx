import Link from "next/link";
import { BookOpen, CalendarDays, NotebookPen, Target } from "lucide-react";
import { getTranslations } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";
import { requireUser } from "@/modules/auth/session";
import { listAgendaBooks } from "@/modules/agenda/queries";
import { formatDayHeading, formatTime } from "@/modules/calendar/format";
import { loadCalendar } from "@/modules/calendar/queries";
import { todayIso } from "@/modules/calendar/timezone";
import { daypartFromHour, hourInZone } from "@/modules/dashboard/daypart";
import { SkyScene } from "@/modules/dashboard/sky-scene";
import styles from "@/modules/dashboard/dashboard.module.css";
import { listNotebooks, listNotes } from "@/modules/notes/queries";
import { listBoardItems, listVisibleBoards } from "@/modules/vision/queries";

export default async function DashboardPage() {
  const user = await requireUser();
  const t = await getTranslations("dashboard");
  const calendarT = await getTranslations("calendar");
  const today = todayIso(user.timezone);
  const daypart = daypartFromHour(hourInZone(user.timezone));
  const calendarUser = {
    id: user.id,
    householdId: user.householdId,
    timezone: user.timezone,
    locale: user.locale,
  };

  const [{ items }, books, notebooks, boards] = await Promise.all([
    loadCalendar(calendarUser, "day", today),
    listAgendaBooks(user.id),
    listNotebooks(user),
    listVisibleBoards(user),
  ]);

  const recentNotes = (
    await Promise.all(
      notebooks.slice(0, 4).map(async (notebook) => {
        const notes = (await listNotes(user, notebook.id)) ?? [];
        return notes.slice(0, 2).map((note) => ({
          id: note.id,
          title: note.title,
          href: `/notes/${notebook.id}?note=${note.id}`,
        }));
      }),
    )
  )
    .flat()
    .slice(0, 5);

  const goals = (
    await Promise.all(
      boards.map(async (board) => {
        const boardItems = await listBoardItems(user, board.id);
        return boardItems
          .filter((item) => item.kind === "goal" && "done" in item.payload && !item.payload.done)
          .map((item) => ({
            id: item.id,
            text: "text" in item.payload ? item.payload.text : board.title,
            href: `/vision/${board.id}`,
          }));
      }),
    )
  )
    .flat()
    .slice(0, 5);

  return (
    <div className="grid gap-4">
      <section className={styles.hero} data-daypart={daypart}>
        <SkyScene daypart={daypart} />
        <div className={styles.copy}>
          <p className={styles.kicker}>{formatDayHeading(today, user.locale)}</p>
          <h1 className={styles.title}>{t(daypart, { name: user.name })}</h1>
          <p className={styles.lead}>{t("lead")}</p>
          <div className={styles.stats}>
            <span className={styles.stat}>
              {formatTime(new Date(), user.locale, user.timezone)}
            </span>
            <span className={styles.stat}>
              {items.length} · {t("today")}
            </span>
            <span className={styles.stat}>
              {goals.length} · {t("goals")}
            </span>
            <span className={styles.stat}>
              {recentNotes.length} · {t("notes")}
            </span>
          </div>
        </div>
      </section>
      <div className={styles.board}>
        <section className={`${glass.pane} ${styles.panel}`} data-tone="today">
          <div className={styles.panelHead}>
            <span className={glass.iconMark}>
              <CalendarDays size={18} aria-hidden="true" />
            </span>
            <h2 className={styles.panelTitle}>{t("today")}</h2>
          </div>
          {items.length === 0 ? (
            <p className={styles.empty}>{t("noEvents")}</p>
          ) : (
            <div className={styles.stack}>
              {items.map((item) => (
                <Link
                  key={item.key}
                  href="/calendar"
                  className={styles.event}
                  data-kind={item.kind}
                >
                  <span className={styles.time}>
                    {item.allDay
                      ? calendarT("allDay")
                      : formatTime(item.startsAt, user.locale, user.timezone)}
                  </span>
                  <span>{item.title}</span>
                </Link>
              ))}
            </div>
          )}
        </section>
        <section className={`${glass.pane} ${styles.panel}`} data-tone="goals">
          <div className={styles.panelHead}>
            <span className={glass.iconMark}>
              <Target size={18} aria-hidden="true" />
            </span>
            <h2 className={styles.panelTitle}>{t("goals")}</h2>
          </div>
          {goals.length === 0 ? (
            <p className={styles.empty}>{t("noGoals")}</p>
          ) : (
            goals.map((goal) => (
              <Link key={goal.id} href={goal.href} className={styles.goal}>
                <span className={styles.goalMark} />
                {goal.text}
              </Link>
            ))
          )}
        </section>
        <section className={`${glass.pane} ${styles.panel}`} data-tone="notes">
          <div className={styles.panelHead}>
            <span className={glass.iconMark}>
              <NotebookPen size={18} aria-hidden="true" />
            </span>
            <h2 className={styles.panelTitle}>{t("notes")}</h2>
          </div>
          {recentNotes.length === 0 ? (
            <p className={styles.empty}>{t("noNotes")}</p>
          ) : (
            recentNotes.map((note, index) => (
              <Link
                key={note.id}
                href={note.href}
                className={styles.note}
                data-tilt={index % 2 === 0 ? "left" : "right"}
              >
                {note.title}
              </Link>
            ))
          )}
        </section>
        <section className={`${glass.pane} ${styles.panel}`} data-tone="books">
          <div className={styles.panelHead}>
            <span className={glass.iconMark}>
              <BookOpen size={18} aria-hidden="true" />
            </span>
            <h2 className={styles.panelTitle}>{t("books")}</h2>
          </div>
          {books.length === 0 ? (
            <p className={styles.empty}>{t("noBooks")}</p>
          ) : (
            <div className={styles.shelf}>
              {books.slice(0, 8).map((book) => (
                <Link
                  key={book.id}
                  href={`/agenda/${book.id}`}
                  title={book.title}
                  aria-label={book.title}
                  className={styles.spine}
                  data-cover={book.cover}
                >
                  {book.title}
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
