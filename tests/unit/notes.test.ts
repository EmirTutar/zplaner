import { describe, expect, it } from "vitest";
import { extractPlainText } from "@/modules/notes/plain-text";

describe("extractPlainText", () => {
  it("reads text nodes from a TipTap document", () => {
    expect(
      extractPlainText({
        type: "doc",
        content: [{ type: "paragraph", content: [{ type: "text", text: "Hello" }] }],
      }),
    ).toBe("Hello");
  });
});
