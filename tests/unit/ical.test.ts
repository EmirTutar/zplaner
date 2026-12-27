import { describe, expect, it } from "vitest";
import { expandEventsForRange } from "@/modules/calendar/expand";
import { normalizeCalendarUrl } from "@/modules/calendar/ical-url";
import { shouldRefresh } from "@/modules/calendar/refresh";

describe("normalizeCalendarUrl", () => {
  it("rewrites webcal to https", () => {
    expect(normalizeCalendarUrl("webcal://example.com/cal.ics")).toBe(
      "https://example.com/cal.ics",
    );
  });

  it("keeps an https URL", () => {
    expect(normalizeCalendarUrl("https://example.com/cal.ics")).toBe(
      "https://example.com/cal.ics",
    );
  });

  it("rejects http URLs", () => {
    expect(() => normalizeCalendarUrl("http://example.com/cal.ics")).toThrow();
  });
});

describe("shouldRefresh", () => {
  it("refreshes after 15 minutes", () => {
    const now = new Date("2026-12-27T12:16:00Z");
    expect(shouldRefresh(new Date("2026-12-27T12:00:00Z"), now)).toBe(true);
    expect(shouldRefresh(new Date("2026-12-27T12:10:00Z"), now)).toBe(false);
  });

  it("refreshes when the source was never fetched", () => {
    expect(shouldRefresh(null, new Date("2026-12-27T12:00:00Z"))).toBe(true);
  });
});

const singleIcs = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//zplaner//EN
BEGIN:VEVENT
UID:single@example.com
DTSTAMP:20261201T000000Z
DTSTART:20261227T100000Z
DTEND:20261227T110000Z
SUMMARY:Standup
END:VEVENT
END:VCALENDAR`;

const weeklyIcs = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//zplaner//EN
BEGIN:VEVENT
UID:weekly@example.com
DTSTAMP:20261201T000000Z
DTSTART:20261207T090000Z
DTEND:20261207T100000Z
RRULE:FREQ=WEEKLY;BYDAY=MO
SUMMARY:Weekly
END:VEVENT
END:VCALENDAR`;

describe("expandEventsForRange", () => {
  it("returns a single event that overlaps the range", () => {
    const events = expandEventsForRange(
      singleIcs,
      new Date("2026-12-27T00:00:00Z"),
      new Date("2026-12-28T00:00:00Z"),
    );
    expect(events).toHaveLength(1);
    expect(events[0]?.title).toBe("Standup");
    expect(events[0]?.uid).toBe("single@example.com");
  });

  it("omits a single event outside the range", () => {
    const events = expandEventsForRange(
      singleIcs,
      new Date("2026-12-20T00:00:00Z"),
      new Date("2026-12-21T00:00:00Z"),
    );
    expect(events).toHaveLength(0);
  });

  it("expands weekly recurrences inside the range", () => {
    const events = expandEventsForRange(
      weeklyIcs,
      new Date("2026-12-21T00:00:00Z"),
      new Date("2026-12-29T00:00:00Z"),
    );
    expect(events.map((event) => event.startsAt.toISOString())).toEqual([
      "2026-12-21T09:00:00.000Z",
      "2026-12-28T09:00:00.000Z",
    ]);
  });
});
