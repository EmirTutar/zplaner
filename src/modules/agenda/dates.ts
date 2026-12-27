const dateKeyPattern = /^\d{4}-\d{2}-\d{2}$/;

export function isDateKey(value: string): boolean {
  return dateKeyPattern.test(value);
}

export function toDateKey(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function pageDateFromDateKey(dateKey: string): Date {
  return new Date(`${dateKey}T12:00:00.000Z`);
}

export function dateKeyFromPageDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function formatAgendaDate(
  date: Date,
  locale: string,
  timeZone = "UTC",
): string {
  return new Intl.DateTimeFormat(locale, {
    dateStyle: "full",
    timeZone,
  }).format(date);
}
