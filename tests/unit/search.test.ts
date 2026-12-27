import { describe, expect, it } from "vitest";
import { matchesQuery } from "@/modules/search/match";

describe("matchesQuery", () => {
  it("matches case-insensitively", () => {
    expect(matchesQuery("Weekly plan", "week")).toBe(true);
    expect(matchesQuery("Weekly plan", "zzz")).toBe(false);
  });
});
