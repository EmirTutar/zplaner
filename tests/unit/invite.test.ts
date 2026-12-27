import { describe, expect, it } from "vitest";
import { isInviteOpen } from "@/modules/household/invite";

describe("isInviteOpen", () => {
  const now = new Date("2026-12-27T12:00:00Z");

  it("accepts a fresh invite", () => {
    expect(
      isInviteOpen({
        expiresAt: new Date("2027-01-03T12:00:00Z"),
        revokedAt: null,
        acceptedAt: null,
        now,
      }),
    ).toBe(true);
  });

  it("rejects expired invites", () => {
    expect(
      isInviteOpen({
        expiresAt: new Date("2026-12-26T12:00:00Z"),
        revokedAt: null,
        acceptedAt: null,
        now,
      }),
    ).toBe(false);
  });
});
