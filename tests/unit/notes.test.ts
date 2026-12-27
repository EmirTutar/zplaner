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

  it("keeps surrounding text when a note contains an image", () => {
    expect(
      extractPlainText({
        type: "doc",
        content: [
          { type: "paragraph", content: [{ type: "text", text: "Before" }] },
          { type: "image", attrs: { fileId: "11111111-1111-4111-8111-111111111111" } },
          { type: "paragraph", content: [{ type: "text", text: "After" }] },
        ],
      }),
    ).toBe("Before After");
  });
});
