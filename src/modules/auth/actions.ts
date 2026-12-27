"use server";

import { count, eq } from "drizzle-orm";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { db } from "@/db/client";
import { households, memberships, users } from "@/db/schema";
import { signIn } from "@/modules/auth/auth";
import { hashPassword } from "@/modules/auth/password";
import { defaultLocale, isLocale } from "@/i18n/config";
import { getEnv } from "@/lib/env";

export async function setupHousehold(formData: FormData) {
  const [{ value }] = await db.select({ value: count() }).from(users);
  if (value > 0) {
    redirect("/en/login");
  }

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const householdName = String(formData.get("household") ?? "").trim();
  const localeValue = String(formData.get("locale") ?? defaultLocale);
  const locale = isLocale(localeValue) ? localeValue : defaultLocale;

  if (!name || !email || password.length < 8 || !householdName) {
    throw new Error("Invalid setup data");
  }

  const [household] = await db
    .insert(households)
    .values({ name: householdName })
    .returning();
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
    householdId: household.id,
  });

  await signIn("credentials", {
    email,
    password,
    redirectTo: "/",
  });
}

export async function loginWithPassword(formData: FormData) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");
  const localeValue = String(formData.get("locale") ?? defaultLocale);
  const locale = isLocale(localeValue) ? localeValue : defaultLocale;

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect(`/${locale}/login?error=invalid`);
    }
    throw error;
  }
}

export async function userCount() {
  const [{ value }] = await db.select({ value: count() }).from(users);
  return value;
}

export async function findUserByEmail(email: string) {
  const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return user ?? null;
}
