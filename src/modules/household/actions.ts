"use server";

import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db/client";
import { households, invites } from "@/db/schema";
import { requireUser } from "@/modules/auth/session";
import { getEnv } from "@/lib/env";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createInviteLink() {
  const user = await requireUser();
  const token = randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await db.insert(invites).values({
    householdId: user.householdId,
    tokenHash: hashToken(token),
    createdBy: user.id,
    expiresAt,
  });
  revalidatePath("/settings");
  return `${getEnv().appUrl}/en/invite/${token}`;
}

export async function renameHousehold(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    throw new Error("Household name is required");
  }
  await db.update(households).set({ name }).where(eq(households.id, user.householdId));
  revalidatePath("/settings");
}

export { hashToken };
