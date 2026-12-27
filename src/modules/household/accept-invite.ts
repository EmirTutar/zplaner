"use server";

import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { invites, memberships, users } from "@/db/schema";
import { hashToken } from "@/modules/household/actions";
import { isInviteOpen } from "@/modules/household/invite";
import { hashPassword } from "@/modules/auth/password";
import { signIn } from "@/modules/auth/auth";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getEnv } from "@/lib/env";

export async function acceptInvite(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const localeValue = String(formData.get("locale") ?? defaultLocale);
  const locale = isLocale(localeValue) ? localeValue : defaultLocale;

  const [invite] = await db
    .select()
    .from(invites)
    .where(eq(invites.tokenHash, hashToken(token)))
    .limit(1);

  if (
    !invite ||
    !isInviteOpen({
      expiresAt: invite.expiresAt,
      revokedAt: invite.revokedAt,
      acceptedAt: invite.acceptedAt,
      now: new Date(),
    })
  ) {
    redirect(`/${locale}/login`);
  }

  if (!name || !email || password.length < 8) {
    throw new Error("Invalid invite data");
  }

  const [user] = await db
    .insert(users)
    .values({
      name,
      email,
      passwordHash: await hashPassword(password),
      locale,
      timezone: getEnv().defaultTimezone,
    })
    .returning();

  await db.insert(memberships).values({
    userId: user.id,
    householdId: invite.householdId,
  });
  await db
    .update(invites)
    .set({ acceptedAt: new Date() })
    .where(eq(invites.id, invite.id));

  await signIn("credentials", {
    email,
    password,
    redirectTo: "/",
  });
}
