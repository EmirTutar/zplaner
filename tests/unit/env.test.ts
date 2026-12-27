import { describe, expect, it } from "vitest";
import { parseEnv } from "@/lib/env";

describe("parseEnv", () => {
  it("reads required variables", () => {
    const env = parseEnv({
      DATABASE_URL: "postgres://zplaner:zplaner@localhost:5432/zplaner",
      AUTH_SECRET: "secret",
      APP_URL: "http://localhost:3000",
      DEFAULT_TIMEZONE: "Europe/Berlin",
    });
    expect(env.defaultTimezone).toBe("Europe/Berlin");
  });

  it("falls back to Europe/Berlin", () => {
    const env = parseEnv({
      DATABASE_URL: "postgres://zplaner:zplaner@localhost:5432/zplaner",
      AUTH_SECRET: "secret",
      APP_URL: "http://localhost:3000",
    });
    expect(env.defaultTimezone).toBe("Europe/Berlin");
  });
});
