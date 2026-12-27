import { describe, expect, it } from "vitest";
import { boardItemKinds, clampItemBox } from "@/modules/vision/items";

describe("vision items", () => {
  it("lists the four item kinds", () => {
    expect(boardItemKinds).toEqual(["image", "quote", "goal", "color"]);
  });

  it("keeps a minimum size", () => {
    expect(clampItemBox({ x: 0, y: 0, w: 10, h: 10 })).toMatchObject({ w: 80, h: 80 });
  });
});
