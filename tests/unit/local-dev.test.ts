import { describe, expect, it } from "vitest";
import { allowLocalAuthSkip, isLocalHost } from "@/modules/auth/local-dev";

describe("isLocalHost", () => {
  it("accepts localhost names", () => {
    expect(isLocalHost("localhost:3000")).toBe(true);
    expect(isLocalHost("127.0.0.1")).toBe(true);
    expect(isLocalHost("[::1]:3000")).toBe(true);
  });

  it("rejects other hosts", () => {
    expect(isLocalHost("zplaner.example")).toBe(false);
    expect(isLocalHost(null)).toBe(false);
  });
});

describe("allowLocalAuthSkip", () => {
  it("skips login only on localhost outside production", () => {
    expect(allowLocalAuthSkip("localhost:3000", "development")).toBe(true);
    expect(allowLocalAuthSkip("localhost:3000", "production")).toBe(false);
    expect(allowLocalAuthSkip("zplaner.example", "development")).toBe(false);
  });
});
