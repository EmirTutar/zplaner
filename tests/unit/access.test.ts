import { describe, expect, it } from "vitest";
import { canEditContent, canReadContent } from "@/db/queries/access";

const members = ["owner", "member"];

describe("access", () => {
  it("hides private content from other members", () => {
    expect(
      canReadContent({
        userId: "member",
        ownerId: "owner",
        visibility: "private",
        memberIds: members,
      }),
    ).toBe(false);
  });

  it("lets every member edit household content", () => {
    expect(
      canEditContent({
        userId: "member",
        ownerId: "owner",
        visibility: "household",
        memberIds: members,
      }),
    ).toBe(true);
  });
});
