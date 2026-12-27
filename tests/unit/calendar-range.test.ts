import { describe, expect, it } from "vitest";
import {
  monthGridIso,
  parseCalendarView,
  visibleIsoDays,
  weekStartIso,
} from "@/modules/calendar/range";

describe("weekStartIso", () => {
  it("starts the week on Monday", () => {
    expect(weekStartIso("2026-12-27")).toBe("2026-12-21");
    expect(weekStartIso("2026-12-21")).toBe("2026-12-21");
    expect(weekStartIso("2026-12-22")).toBe("2026-12-21");
  });
});

describe("visibleIsoDays", () => {
  it("returns one day for the day view", () => {
    expect(visibleIsoDays("day", "2026-12-27")).toEqual(["2026-12-27"]);
  });

  it("returns Monday through Sunday for the week view", () => {
    expect(visibleIsoDays("week", "2026-12-27")).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
      "2026-12-26",
      "2026-12-27",
    ]);
  });
});

describe("monthGridIso", () => {
  it("pads the month so the grid starts on Monday", () => {
    const days = monthGridIso("2026-12-15");
    expect(days).toHaveLength(42);
    expect(days[0]).toBe("2026-11-30");
    expect(days[1]).toBe("2026-12-01");
    expect(days[41]).toBe("2027-01-10");
  });
});

describe("parseCalendarView", () => {
  it("accepts day, week, and month", () => {
    expect(parseCalendarView("day")).toBe("day");
    expect(parseCalendarView("week")).toBe("week");
    expect(parseCalendarView("month")).toBe("month");
  });

  it("falls back to week", () => {
    expect(parseCalendarView(undefined)).toBe("week");
    expect(parseCalendarView("year")).toBe("week");
  });
});
