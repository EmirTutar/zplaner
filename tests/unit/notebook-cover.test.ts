import { describe, expect, it } from "vitest";
import { notebookCoverFromId } from "@/modules/notes/notebook-cover";

describe("notebookCoverFromId", () => {
  it("returns a stable cover for the same notebook", () => {
    expect(notebookCoverFromId("dc04ca8f-3b28-4963-87ec-adb1be05b340")).toBe(
      notebookCoverFromId("dc04ca8f-3b28-4963-87ec-adb1be05b340"),
    );
  });
});
