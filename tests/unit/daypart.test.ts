import { describe, expect, it } from "vitest";
import { daypartFromHour, hourInZone } from "@/modules/dashboard/daypart";

describe("daypartFromHour", () => {
  it("splits the day into morning, afternoon, evening, and night", () => {
    expect(daypartFromHour(5)).toBe("morning");
    expect(daypartFromHour(11)).toBe("morning");
    expect(daypartFromHour(12)).toBe("afternoon");
    expect(daypartFromHour(16)).toBe("afternoon");
    expect(daypartFromHour(17)).toBe("evening");
    expect(daypartFromHour(21)).toBe("evening");
    expect(daypartFromHour(22)).toBe("night");
    expect(daypartFromHour(4)).toBe("night");
  });
});

describe("hourInZone", () => {
  it("reads the hour in the household timezone", () => {
    const noonUtc = new Date("2026-12-27T12:00:00.000Z");
    expect(hourInZone("UTC", noonUtc)).toBe(12);
    expect(hourInZone("Europe/Berlin", noonUtc)).toBe(13);
  });
});
