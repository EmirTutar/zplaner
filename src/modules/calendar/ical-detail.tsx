import glass from "@/components/glass/glass.module.css";
import styles from "@/modules/calendar/calendar.module.css";
import type { CalendarLabels } from "@/modules/calendar/event-form";
import { formatTime } from "@/modules/calendar/format";
import { calendarHref } from "@/modules/calendar/href";
import type { CalendarItem } from "@/modules/calendar/queries";
import type { CalendarView } from "@/modules/calendar/range";

export function IcalDetail({
  labels,
  item,
  locale,
  timeZone,
  view,
  date,
}: {
  labels: CalendarLabels;
  item: CalendarItem;
  locale: string;
  timeZone: string;
  view: CalendarView;
  date: string;
}) {
  return (
    <aside className={`${glass.surface} ${styles.slide}`} aria-labelledby="ical-detail-title">
      <div className={styles.row}>
        <h2 id="ical-detail-title" className="text-xl font-semibold">
          {item.title}
        </h2>
        <a className={glass.btnGlass} href={calendarHref({ view, date })}>
          {labels.close}
        </a>
      </div>
      <p className={styles.muted}>
        {labels.subscribed}
        {item.sourceName ? ` · ${item.sourceName}` : ""}
      </p>
      <p>
        {item.allDay
          ? labels.allDay
          : `${formatTime(item.startsAt, locale, timeZone)} – ${formatTime(item.endsAt, locale, timeZone)}`}
      </p>
      {item.location ? <p>{item.location}</p> : null}
      {item.notes ? <p>{item.notes}</p> : null}
    </aside>
  );
}
