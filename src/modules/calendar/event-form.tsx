"use client";

import { useState } from "react";
import glass from "@/components/glass/glass.module.css";
import {
  createEvent,
  deleteEvent,
  updateEvent,
} from "@/modules/calendar/actions";
import styles from "@/modules/calendar/calendar.module.css";
import { calendarHref } from "@/modules/calendar/href";
import type { CalendarBookOption } from "@/modules/calendar/queries";
import type { CalendarView } from "@/modules/calendar/range";
import {
  formatDateLocal,
  formatDateTimeLocal,
} from "@/modules/calendar/timezone";

export type CalendarLabels = {
  title: string;
  day: string;
  week: string;
  month: string;
  today: string;
  previous: string;
  next: string;
  newEvent: string;
  editEvent: string;
  eventTitle: string;
  startsAt: string;
  endsAt: string;
  allDay: string;
  location: string;
  notes: string;
  visibility: string;
  private: string;
  household: string;
  book: string;
  noBook: string;
  save: string;
  delete: string;
  cancel: string;
  close: string;
  empty: string;
  sources: string;
  addSource: string;
  sourceName: string;
  sourceUrl: string;
  refresh: string;
  lastError: string;
  subscribed: string;
  ownEvent: string;
};

type EventFormProps = {
  labels: CalendarLabels;
  books: CalendarBookOption[];
  timeZone: string;
  view: CalendarView;
  date: string;
  event?: {
    id: string;
    title: string;
    startsAt: string;
    endsAt: string;
    allDay: boolean;
    location: string;
    notes: string;
    visibility: "private" | "household";
    bookId: string | null;
    canEdit: boolean;
  };
};

export function EventForm({
  labels,
  books,
  timeZone,
  view,
  date,
  event,
}: EventFormProps) {
  const [allDay, setAllDay] = useState(event?.allDay ?? false);
  const startDateDefault = event
    ? formatDateLocal(new Date(event.startsAt), timeZone)
    : date;
  const endDateDefault = event
    ? formatDateLocal(new Date(new Date(event.endsAt).getTime() - 1), timeZone)
    : date;
  const startTimeDefault = event
    ? formatDateTimeLocal(new Date(event.startsAt), timeZone)
    : `${date}T09:00`;
  const endTimeDefault = event
    ? formatDateTimeLocal(new Date(event.endsAt), timeZone)
    : `${date}T10:00`;

  return (
    <aside className={`${glass.surface} ${styles.slide}`} aria-labelledby="event-form-title">
      <div className={styles.row}>
        <h2 id="event-form-title" className="text-xl font-semibold">
          {event ? labels.editEvent : labels.newEvent}
        </h2>
        <a className={styles.button} href={calendarHref({ view, date })}>
          {labels.close}
        </a>
      </div>
      <form className={styles.form} action={event ? updateEvent : createEvent}>
        <input type="hidden" name="view" value={view} />
        <input type="hidden" name="date" value={date} />
        {event ? <input type="hidden" name="eventId" value={event.id} /> : null}
        <label>
          {labels.eventTitle}
          <input name="title" required maxLength={200} defaultValue={event?.title ?? ""} />
        </label>
        <label>
          <span>
            <input
              type="checkbox"
              name="allDay"
              checked={allDay}
              onChange={(change) => setAllDay(change.target.checked)}
            />{" "}
            {labels.allDay}
          </span>
        </label>
        {allDay ? (
          <>
            <label>
              {labels.startsAt}
              <input type="date" name="startDate" required defaultValue={startDateDefault} />
            </label>
            <label>
              {labels.endsAt}
              <input type="date" name="endDate" required defaultValue={endDateDefault} />
            </label>
          </>
        ) : (
          <>
            <label>
              {labels.startsAt}
              <input
                type="datetime-local"
                name="startsAt"
                required
                defaultValue={startTimeDefault}
              />
            </label>
            <label>
              {labels.endsAt}
              <input
                type="datetime-local"
                name="endsAt"
                required
                defaultValue={endTimeDefault}
              />
            </label>
          </>
        )}
        <label>
          {labels.location}
          <input name="location" maxLength={300} defaultValue={event?.location ?? ""} />
        </label>
        <label>
          {labels.notes}
          <textarea name="notes" maxLength={4000} defaultValue={event?.notes ?? ""} />
        </label>
        <label>
          {labels.visibility}
          <select name="visibility" defaultValue={event?.visibility ?? "private"}>
            <option value="private">{labels.private}</option>
            <option value="household">{labels.household}</option>
          </select>
        </label>
        <label>
          {labels.book}
          <select name="bookId" defaultValue={event?.bookId ?? ""}>
            <option value="">{labels.noBook}</option>
            {books.map((book) => (
              <option key={book.id} value={book.id}>
                {book.title}
              </option>
            ))}
          </select>
        </label>
        <div className={styles.row}>
          <button className={`${styles.button} ${styles.buttonPrimary}`} type="submit">
            {labels.save}
          </button>
          <a className={styles.button} href={calendarHref({ view, date })}>
            {labels.cancel}
          </a>
        </div>
      </form>
      {event?.canEdit ? (
        <form action={deleteEvent} className="mt-4">
          <input type="hidden" name="eventId" value={event.id} />
          <input type="hidden" name="view" value={view} />
          <input type="hidden" name="date" value={date} />
          <button className={styles.button} type="submit">
            {labels.delete}
          </button>
        </form>
      ) : null}
    </aside>
  );
}
