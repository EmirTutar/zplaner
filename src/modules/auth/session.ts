import "server-only";

import { asc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { memberships, users } from "@/db/schema";
import { auth } from "@/modules/auth/auth";
import { allowLocalAuthSkip } from "@/modules/auth/local-dev";
import { defaultLocale, isLocale, type Locale } from "@/i18n/config";

async function loadUser(userId: string) {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user) {
    return null;
  }
  const [membership] = await db
    .select()
    .from(memberships)
    .where(eq(memberships.userId, user.id))
    .limit(1);
  if (!membership) {
    return null;
  }
  const locale: Locale = isLocale(user.locale) ? user.locale : defaultLocale;
  return { ...user, locale, householdId: membership.householdId };
}

async function loadLocalDevUser() {
  const host = (await headers()).get("host");
  if (!allowLocalAuthSkip(host)) {
    return null;
  }
  const [user] = await db.select().from(users).orderBy(asc(users.createdAt)).limit(1);
  if (!user) {
    return null;
  }
  return loadUser(user.id);
}

export async function getCurrentUser() {
  const session = await auth();
  const userId = session?.user?.id;
  if (userId) {
    return loadUser(userId);
  }
  return loadLocalDevUser();
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/en/login");
  }
  return user;
}
