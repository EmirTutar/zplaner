import { describe, expect, it } from "vitest";
import { resolveSignedOutLocale } from "@/i18n/resolve-locale";

describe("locale", () => {
  it("uses the browser language when supported", () => {
    expect(resolveSignedOutLocale("de-DE")).toBe("de");
    expect(resolveSignedOutLocale("tr")).toBe("tr");
  });

  it("falls back to English", () => {
    expect(resolveSignedOutLocale("fr")).toBe("en");
    expect(resolveSignedOutLocale(null)).toBe("en");
  });
});
