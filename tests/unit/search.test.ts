import { describe, expect, it } from "vitest";
import { boardItemSearchText } from "@/modules/search/board-text";
import { matchesQuery } from "@/modules/search/match";

describe("matchesQuery", () => {
  it("matches case-insensitively", () => {
    expect(matchesQuery("Weekly plan", "week")).toBe(true);
    expect(matchesQuery("Weekly plan", "zzz")).toBe(false);
  });
});

describe("boardItemSearchText", () => {
  it("reads quote and goal text and ignores colour blocks", () => {
    expect(boardItemSearchText("quote", { text: "A line to keep", source: "Kitchen" })).toBe(
      "A line to keep Kitchen",
    );
    expect(boardItemSearchText("goal", { text: "A goal to reach", done: false })).toBe(
      "A goal to reach",
    );
    expect(boardItemSearchText("color", { hex: "#0f6e62" })).toBe("");
  });
});
