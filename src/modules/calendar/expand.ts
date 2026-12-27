import ical, { type CalendarComponent, type VEvent } from "node-ical";
import { icalText } from "@/modules/calendar/ical-text";

export type ExpandedIcalEvent = {
  uid: string;
  recurrenceId: string;
  title: string;
  startsAt: Date;
  endsAt: Date;
  allDay: boolean;
  location: string;
  notes: string;
};

function isVEvent(value: CalendarComponent | undefined): value is VEvent {
  return value?.type === "VEVENT";
}

export function expandEventsForRange(
  ics: string,
  rangeStart: Date,
  rangeEnd: Date,
): ExpandedIcalEvent[] {
  if (rangeEnd.getTime() <= rangeStart.getTime()) {
    return [];
  }

  const parsed = ical.sync.parseICS(ics);
  const inclusiveEnd = new Date(rangeEnd.getTime() - 1);
  const expanded: ExpandedIcalEvent[] = [];

  for (const value of Object.values(parsed)) {
    if (!isVEvent(value) || value.recurrenceid) {
      continue;
    }

    const instances = ical.expandRecurringEvent(value, {
      from: rangeStart,
      to: inclusiveEnd,
      expandOngoing: true,
    });

    for (const instance of instances) {
      const source = instance.event;
      expanded.push({
        uid: source.uid,
        recurrenceId: source.recurrenceid
          ? source.recurrenceid.toISOString()
          : instance.isRecurring
            ? instance.start.toISOString()
            : "",
        title: icalText(instance.summary) || icalText(source.summary) || "Untitled",
        startsAt: instance.start,
        endsAt: instance.end,
        allDay: instance.isFullDay,
        location: icalText(source.location),
        notes: icalText(source.description),
      });
    }
  }

  return expanded.sort(
    (left, right) => left.startsAt.getTime() - right.startsAt.getTime(),
  );
}
