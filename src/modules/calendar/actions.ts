"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { db } from "@/db/client";
import { canEditContent, canReadContent } from "@/db/queries/access";
import { books, events, icalSources } from "@/db/schema";
import { isAgendaBookKind } from "@/modules/agenda/kinds";
import { requireUser } from "@/modules/auth/session";
import {
  refreshSource,
  refreshVisibleSources,
} from "@/modules/calendar/fetch-source";
import { normalizeCalendarUrl } from "@/modules/calendar/ical-url";
import { parseEventForm, parseSourceForm } from "@/modules/calendar/input";
import { householdMemberIds } from "@/modules/calendar/queries";

function calendarPath(formData: FormData): string {
  const view = String(formData.get("view") ?? "week");
  const date = String(formData.get("date") ?? "");
  const params = new URLSearchParams();
  if (view) {
    params.set("view", view);
  }
  if (date) {
    params.set("date", date);
  }
  const query = params.toString();
  return query ? `/calendar?${query}` : "/calendar";
}

async function assertBookReadable(
  userId: string,
  householdId: string,
  bookId: string | null,
  memberIds: string[],
) {
  if (!bookId) {
    return;
  }
  const [book] = await db
    .select()
    .from(books)
    .where(and(eq(books.id, bookId), eq(books.householdId, householdId)))
    .limit(1);
  if (
    !book ||
    !isAgendaBookKind(book.kind) ||
    !canReadContent({
      userId,
      ownerId: book.ownerId,
      visibility: book.visibility,
      memberIds,
    })
  ) {
    notFound();
  }
}

export async function createEvent(formData: FormData) {
  const user = await requireUser();
  const memberIds = await householdMemberIds(user.householdId);
  const input = parseEventForm(formData, user.timezone);
  await assertBookReadable(user.id, user.householdId, input.bookId, memberIds);

  await db.insert(events).values({
    householdId: user.householdId,
    ownerId: user.id,
    visibility: input.visibility,
    bookId: input.bookId,
    title: input.title,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
    allDay: input.allDay,
    location: input.location,
    notes: input.notes,
  });

  revalidatePath("/calendar");
  redirect(calendarPath(formData));
}

export async function updateEvent(formData: FormData) {
  const user = await requireUser();
  const eventId = String(formData.get("eventId") ?? "");
  const memberIds = await householdMemberIds(user.householdId);
  const [row] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.householdId, user.householdId)))
    .limit(1);

  if (
    !row ||
    !canEditContent({
      userId: user.id,
      ownerId: row.ownerId,
      visibility: row.visibility,
      memberIds,
    })
  ) {
    notFound();
  }

  const input = parseEventForm(formData, user.timezone);
  await assertBookReadable(user.id, user.householdId, input.bookId, memberIds);

  await db
    .update(events)
    .set({
      visibility: input.visibility,
      bookId: input.bookId,
      title: input.title,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      allDay: input.allDay,
      location: input.location,
      notes: input.notes,
    })
    .where(eq(events.id, row.id));

  revalidatePath("/calendar");
  redirect(calendarPath(formData));
}

export async function deleteEvent(formData: FormData) {
  const user = await requireUser();
  const eventId = String(formData.get("eventId") ?? "");
  const memberIds = await householdMemberIds(user.householdId);
  const [row] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.householdId, user.householdId)))
    .limit(1);

  if (
    !row ||
    !canEditContent({
      userId: user.id,
      ownerId: row.ownerId,
      visibility: row.visibility,
      memberIds,
    })
  ) {
    notFound();
  }

  await db.delete(events).where(eq(events.id, row.id));
  revalidatePath("/calendar");
  redirect(calendarPath(formData));
}

export async function createSource(formData: FormData) {
  const user = await requireUser();
  const input = parseSourceForm(formData);
  const url = normalizeCalendarUrl(input.url);

  const [source] = await db
    .insert(icalSources)
    .values({
      householdId: user.householdId,
      ownerId: user.id,
      visibility: input.visibility,
      name: input.name,
      url,
    })
    .returning();

  await refreshSource(source);
  revalidatePath("/calendar");
}

export async function deleteSource(formData: FormData) {
  const user = await requireUser();
  const sourceId = String(formData.get("sourceId") ?? "");
  const memberIds = await householdMemberIds(user.householdId);
  const [row] = await db
    .select()
    .from(icalSources)
    .where(
      and(
        eq(icalSources.id, sourceId),
        eq(icalSources.householdId, user.householdId),
      ),
    )
    .limit(1);

  if (
    !row ||
    !canEditContent({
      userId: user.id,
      ownerId: row.ownerId,
      visibility: row.visibility,
      memberIds,
    })
  ) {
    notFound();
  }

  await db.delete(icalSources).where(eq(icalSources.id, row.id));
  revalidatePath("/calendar");
}

export async function refreshSources(formData: FormData) {
  const user = await requireUser();
  const sourceId = String(formData.get("sourceId") ?? "");
  if (sourceId) {
    const memberIds = await householdMemberIds(user.householdId);
    const [row] = await db
      .select()
      .from(icalSources)
      .where(
        and(
          eq(icalSources.id, sourceId),
          eq(icalSources.householdId, user.householdId),
        ),
      )
      .limit(1);
    if (
      !row ||
      !canReadContent({
        userId: user.id,
        ownerId: row.ownerId,
        visibility: row.visibility,
        memberIds,
      })
    ) {
      notFound();
    }
    await refreshSource(row);
  } else {
    await refreshVisibleSources(user);
  }
  revalidatePath(calendarPath(formData).split("?")[0] ?? "/calendar");
  revalidatePath("/calendar");
}
