import styles from "@/modules/calendar/calendar.module.css";
import type { CalendarLabels } from "@/modules/calendar/event-form";
import {
  formatDayNumber,
  formatTime,
  formatWeekdayShort,
} from "@/modules/calendar/format";
import { calendarHref } from "@/modules/calendar/href";
import {
  itemOccursOnDay,
  type CalendarItem,
} from "@/modules/calendar/queries";
import type { CalendarView } from "@/modules/calendar/range";

function EventChip({
  item,
  locale,
  timeZone,
  view,
  date,
  allDayLabel,
}: {
  item: CalendarItem;
  locale: string;
  timeZone: string;
  view: CalendarView;
  date: string;
  allDayLabel: string;
}) {
  const href =
    item.kind === "own"
      ? calendarHref({ view, date, event: item.id })
      : calendarHref({ view, date, ical: item.id });
  const time = item.allDay
    ? allDayLabel
    : formatTime(item.startsAt, locale, timeZone);

  return (
    <a className={styles.chip} data-kind={item.kind} href={href}>
      <span className={styles.muted}>{time}</span> {item.title}
    </a>
  );
}

export function CalendarGrid({
  labels,
  view,
  date,
  days,
  items,
  locale,
  timeZone,
  today,
}: {
  labels: CalendarLabels;
  view: CalendarView;
  date: string;
  days: string[];
  items: CalendarItem[];
  locale: string;
  timeZone: string;
  today: string;
}) {
  if (view === "day") {
    const dayItems = items.filter((item) =>
      itemOccursOnDay(item, date, timeZone),
    );
    return (
      <div className={styles.dayList}>
        {dayItems.length === 0 ? (
          <p className={styles.muted}>{labels.empty}</p>
        ) : (
          dayItems.map((item) => (
            <EventChip
              key={item.key}
              item={item}
              locale={locale}
              timeZone={timeZone}
              view={view}
              date={date}
              allDayLabel={labels.allDay}
            />
          ))
        )}
      </div>
    );
  }

  const currentMonth = date.slice(0, 7);

  return (
    <div className={view === "week" ? styles.week : styles.month}>
      {days.map((day) => {
        const dayItems = items.filter((item) =>
          itemOccursOnDay(item, day, timeZone),
        );
        return (
          <section
            key={day}
            className={view === "week" ? styles.dayColumn : styles.monthCell}
            data-outside={
              view === "month" && !day.startsWith(currentMonth) ? "true" : "false"
            }
          >
            <a
              href={calendarHref({ view: "day", date: day })}
              className={styles.muted}
            >
              {formatWeekdayShort(day, locale)} {formatDayNumber(day)}
              {day === today ? " ·" : ""}
            </a>
            {dayItems.map((item) => (
              <EventChip
                key={`${day}:${item.key}`}
                item={item}
                locale={locale}
                timeZone={timeZone}
                view={view}
                date={date}
                allDayLabel={labels.allDay}
              />
            ))}
          </section>
        );
      })}
    </div>
  );
}
