"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { isLocale } from "@/i18n/config";
import { requireUser } from "@/modules/auth/session";

const themes = ["light", "dark", "system"] as const;
const grounds = ["dawn", "ocean", "forest", "lavender", "sunset", "sand"] as const;

export async function updateLocale(formData: FormData) {
  const user = await requireUser();
  const locale = String(formData.get("locale") ?? "");
  if (!isLocale(locale)) {
    throw new Error("Unsupported locale");
  }
  await db.update(users).set({ locale }).where(eq(users.id, user.id));
  const cookieStore = await cookies();
  cookieStore.set("zplaner_locale", locale, { path: "/" });
  revalidatePath("/", "layout");
  revalidatePath("/settings");
}

export async function updateTheme(formData: FormData) {
  const user = await requireUser();
  const theme = String(formData.get("theme") ?? "");
  if (!themes.includes(theme as (typeof themes)[number])) {
    throw new Error("Unsupported theme");
  }
  await db
    .update(users)
    .set({ theme: theme as (typeof themes)[number] })
    .where(eq(users.id, user.id));
  revalidatePath("/", "layout");
  revalidatePath("/settings");
}

export async function updateGround(formData: FormData) {
  const user = await requireUser();
  const ground = String(formData.get("ground") ?? "");
  if (!grounds.includes(ground as (typeof grounds)[number])) {
    throw new Error("Unsupported ground");
  }
  await db.update(users).set({ ground }).where(eq(users.id, user.id));
  revalidatePath("/", "layout");
  revalidatePath("/settings");
}

export async function updateTimezone(formData: FormData) {
  const user = await requireUser();
  const timezone = String(formData.get("timezone") ?? "").trim();
  if (!timezone) {
    throw new Error("Timezone is required");
  }
  await db.update(users).set({ timezone }).where(eq(users.id, user.id));
  revalidatePath("/", "layout");
  revalidatePath("/settings");
}
