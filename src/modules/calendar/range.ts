export const calendarViews = ["day", "week", "month"] as const;
export type CalendarView = (typeof calendarViews)[number];

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) {
    return false;
  }
  const [year, month, day] = value.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return (
    utc.getUTCFullYear() === year &&
    utc.getUTCMonth() === month - 1 &&
    utc.getUTCDate() === day
  );
}

export function parseCalendarView(value: string | undefined): CalendarView {
  if (value === "day" || value === "week" || value === "month") {
    return value;
  }
  return "week";
}

export function addDaysIso(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return utc.toISOString().slice(0, 10);
}

export function addMonthsIso(iso: string, months: number): string {
  const [year, month, day] = iso.split("-").map(Number);
  const first = new Date(Date.UTC(year, month - 1 + months, 1));
  const lastDay = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const clamped = Math.min(day, lastDay);
  return new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), clamped),
  )
    .toISOString()
    .slice(0, 10);
}

function weekdayIndex(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day)).getUTCDay();
}

export function weekStartIso(iso: string): string {
  const weekday = weekdayIndex(iso);
  const offset = weekday === 0 ? 6 : weekday - 1;
  return addDaysIso(iso, -offset);
}

export function monthGridIso(iso: string): string[] {
  const [year, month] = iso.split("-").map(Number);
  const firstOfMonth = `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-01`;
  const start = weekStartIso(firstOfMonth);
  return Array.from({ length: 42 }, (_, index) => addDaysIso(start, index));
}

export function visibleIsoDays(view: CalendarView, iso: string): string[] {
  if (view === "day") {
    return [iso];
  }
  if (view === "week") {
    const start = weekStartIso(iso);
    return Array.from({ length: 7 }, (_, index) => addDaysIso(start, index));
  }
  return monthGridIso(iso);
}

export function shiftAnchor(view: CalendarView, iso: string, direction: -1 | 1): string {
  if (view === "day") {
    return addDaysIso(iso, direction);
  }
  if (view === "week") {
    return addDaysIso(iso, direction * 7);
  }
  return addMonthsIso(iso, direction);
}
