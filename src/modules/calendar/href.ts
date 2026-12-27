import type { CalendarView } from "@/modules/calendar/range";

export function calendarHref(input: {
  view: CalendarView;
  date: string;
  event?: string;
  ical?: string;
  compose?: boolean;
}): string {
  const params = new URLSearchParams();
  params.set("view", input.view);
  params.set("date", input.date);
  if (input.event) {
    params.set("event", input.event);
  }
  if (input.ical) {
    params.set("ical", input.ical);
  }
  if (input.compose) {
    params.set("compose", "1");
  }
  return `/calendar?${params.toString()}`;
}
