import { describe, expect, it } from "vitest";
import { assertUpload } from "@/modules/files/limits";

describe("assertUpload", () => {
  it("accepts a small png", () => {
    expect(() => assertUpload({ mime: "image/png", byteSize: 1200 })).not.toThrow();
  });

  it("rejects files over 2 MB", () => {
    expect(() =>
      assertUpload({ mime: "image/png", byteSize: 2 * 1024 * 1024 + 1 }),
    ).toThrow(/2 MB/);
  });
});
