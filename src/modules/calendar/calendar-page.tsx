import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { notFound } from "next/navigation";
import glass from "@/components/glass/glass.module.css";
import { defaultLocale, isLocale } from "@/i18n/config";
import { requireUser } from "@/modules/auth/session";
import { CalendarGrid } from "@/modules/calendar/calendar-grid";
import styles from "@/modules/calendar/calendar.module.css";
import { EventForm, type CalendarLabels } from "@/modules/calendar/event-form";
import { refreshStaleSources } from "@/modules/calendar/fetch-source";
import { formatDayHeading, formatMonthHeading } from "@/modules/calendar/format";
import { calendarHref } from "@/modules/calendar/href";
import { IcalDetail } from "@/modules/calendar/ical-detail";
import {
  getOwnEvent,
  listCalendarBooks,
  loadCalendar,
} from "@/modules/calendar/queries";
import {
  isIsoDate,
  parseCalendarView,
  shiftAnchor,
  weekStartIso,
} from "@/modules/calendar/range";
import { SourcePanel } from "@/modules/calendar/source-panel";
import { todayIso } from "@/modules/calendar/timezone";

function firstParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function loadLabels(locale: string): Promise<CalendarLabels> {
  const messages = (await import(`@/i18n/messages/${locale}.json`)).default as {
    calendar: Record<string, string>;
    common: Record<string, string>;
  };
  const t = messages.calendar;
  const common = messages.common;
  return {
    title: t.title,
    day: t.day,
    week: t.week,
    month: t.month,
    today: t.today,
    previous: t.previous,
    next: t.next,
    newEvent: t.newEvent,
    editEvent: t.editEvent,
    eventTitle: t.eventTitle,
    startsAt: t.startsAt,
    endsAt: t.endsAt,
    allDay: t.allDay,
    location: t.location,
    notes: t.notes,
    visibility: t.visibility,
    private: common.private,
    household: common.household,
    book: t.book,
    noBook: t.noBook,
    save: common.save,
    delete: common.delete,
    cancel: common.cancel,
    close: t.close,
    empty: t.empty,
    sources: t.sources,
    addSource: t.addSource,
    sourceName: t.sourceName,
    sourceUrl: t.sourceUrl,
    refresh: t.refresh,
    lastError: t.lastError,
    subscribed: t.subscribed,
    ownEvent: t.ownEvent,
  };
}

export default async function CalendarPage({
  searchParams,
}: {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const params = searchParams ? await searchParams : {};
  const labels = await loadLabels(isLocale(user.locale) ? user.locale : defaultLocale);

  const view = parseCalendarView(firstParam(params.view));
  const today = todayIso(user.timezone);
  const requestedDate = firstParam(params.date);
  const date =
    requestedDate && isIsoDate(requestedDate) ? requestedDate : today;

  await refreshStaleSources(user);

  const [{ days, items, sources }, books] = await Promise.all([
    loadCalendar(user, view, date),
    listCalendarBooks(user),
  ]);

  const eventId = firstParam(params.event);
  const icalId = firstParam(params.ical);
  const compose = firstParam(params.compose) === "1";

  const ownEvent = eventId ? await getOwnEvent(user, eventId) : null;
  if (eventId && !ownEvent) {
    notFound();
  }
  const icalItem = icalId
    ? items.find((item) => item.kind === "ical" && item.id === icalId)
    : undefined;
  if (icalId && !icalItem) {
    notFound();
  }

  const heading =
    view === "day"
      ? formatDayHeading(date, user.locale)
      : view === "week"
        ? `${formatDayHeading(weekStartIso(date), user.locale)} – ${formatDayHeading(days[6] ?? date, user.locale)}`
        : formatMonthHeading(date, user.locale);

  return (
    <div className={styles.layout}>
      <section className={`${glass.pane} p-6`}>
        <div className={styles.toolbar}>
          <h1 className="text-2xl font-semibold">{labels.title}</h1>
          <div className={styles.toolbarGrow} />
          <a
            className={styles.iconButton}
            href={calendarHref({ view, date: shiftAnchor(view, date, -1) })}
            aria-label={labels.previous}
            title={labels.previous}
          >
            <ChevronLeft size={18} />
          </a>
          <a className={styles.button} href={calendarHref({ view, date: today })}>
            {labels.today}
          </a>
          <a
            className={styles.iconButton}
            href={calendarHref({ view, date: shiftAnchor(view, date, 1) })}
            aria-label={labels.next}
            title={labels.next}
          >
            <ChevronRight size={18} />
          </a>
          <a
            className={`${styles.iconButton} ${styles.buttonPrimary}`}
            href={calendarHref({ view, date, compose: true })}
            aria-label={labels.newEvent}
            title={labels.newEvent}
          >
            <Plus size={18} />
          </a>
        </div>
        <p className={`mt-3 mb-4 text-lg ${styles.heading}`}>{heading}</p>
        <div className={`${styles.views} mb-4`}>
          {(["day", "week", "month"] as const).map((entry) => (
            <a
              key={entry}
              className={styles.viewLink}
              data-active={view === entry}
              href={calendarHref({ view: entry, date })}
            >
              {labels[entry]}
            </a>
          ))}
        </div>
        <CalendarGrid
          labels={labels}
          view={view}
          date={date}
          days={days}
          items={items}
          locale={user.locale}
          timeZone={user.timezone}
          today={today}
        />
      </section>
      <section className={`${glass.pane} p-6`}>
        <SourcePanel labels={labels} sources={sources} view={view} date={date} />
      </section>
      {compose ? (
        <EventForm
          labels={labels}
          books={books}
          timeZone={user.timezone}
          view={view}
          date={date}
        />
      ) : null}
      {ownEvent ? (
        <EventForm
          labels={labels}
          books={books}
          timeZone={user.timezone}
          view={view}
          date={date}
          event={{
            id: ownEvent.id,
            title: ownEvent.title,
            startsAt: ownEvent.startsAt.toISOString(),
            endsAt: ownEvent.endsAt.toISOString(),
            allDay: ownEvent.allDay,
            location: ownEvent.location,
            notes: ownEvent.notes,
            visibility: ownEvent.visibility,
            bookId: ownEvent.bookId,
            canEdit: ownEvent.canEdit,
          }}
        />
      ) : null}
      {icalItem ? (
        <IcalDetail
          labels={labels}
          item={icalItem}
          locale={user.locale}
          timeZone={user.timezone}
          view={view}
          date={date}
        />
      ) : null}
    </div>
  );
}
