import "server-only";

import { eq } from "drizzle-orm";
import ical, { type VEvent } from "node-ical";
import { db } from "@/db/client";
import { icalEvents, icalSources } from "@/db/schema";
import { icalText } from "@/modules/calendar/ical-text";
import { normalizeCalendarUrl } from "@/modules/calendar/ical-url";
import { shouldRefresh } from "@/modules/calendar/refresh";
import type { CalendarUser } from "@/modules/calendar/queries";
import { listVisibleSources } from "@/modules/calendar/queries";

const FETCH_TIMEOUT_MS = 10_000;
const MAX_ICS_BYTES = 2 * 1024 * 1024;

type SourceRow = typeof icalSources.$inferSelect;

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message.slice(0, 500);
  }
  return "Calendar fetch failed";
}

async function downloadIcs(url: string): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      signal: controller.signal,
      redirect: "follow",
      headers: {
        Accept: "text/calendar, text/plain;q=0.9, */*;q=0.8",
        "User-Agent": "zplaner",
      },
    });
    if (!response.ok) {
      throw new Error(`Fetch failed (${response.status})`);
    }
    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > MAX_ICS_BYTES) {
      throw new Error("Calendar feed is too large");
    }
    return buffer.toString("utf8");
  } finally {
    clearTimeout(timer);
  }
}

async function replaceStoredEvents(sourceId: string, ics: string) {
  const parsed = ical.sync.parseICS(ics);
  const rows: Array<typeof icalEvents.$inferInsert> = [];

  for (const value of Object.values(parsed)) {
    if (!value || value.type !== "VEVENT") {
      continue;
    }
    const event = value as VEvent;
    const startsAt = event.start;
    const endsAt = event.end ?? event.start;
    rows.push({
      sourceId,
      uid: event.uid,
      recurrenceId: event.recurrenceid ? event.recurrenceid.toISOString() : "",
      title: icalText(event.summary) || "Untitled",
      startsAt,
      endsAt,
      allDay: event.datetype === "date",
      raw: ics,
    });
  }

  await db.transaction(async (tx) => {
    await tx.delete(icalEvents).where(eq(icalEvents.sourceId, sourceId));
    if (rows.length > 0) {
      await tx.insert(icalEvents).values(rows);
    }
  });
}

export async function refreshSource(source: SourceRow): Promise<void> {
  const now = new Date();
  try {
    const url = normalizeCalendarUrl(source.url);
    const ics = await downloadIcs(url);
    await replaceStoredEvents(source.id, ics);
    await db
      .update(icalSources)
      .set({ lastFetchedAt: now, lastError: null, url })
      .where(eq(icalSources.id, source.id));
  } catch (error) {
    await db
      .update(icalSources)
      .set({ lastFetchedAt: now, lastError: errorMessage(error) })
      .where(eq(icalSources.id, source.id));
  }
}

export async function refreshStaleSources(user: CalendarUser): Promise<void> {
  const sources = await listVisibleSources(user);
  const now = new Date();
  for (const source of sources) {
    if (shouldRefresh(source.lastFetchedAt, now)) {
      await refreshSource(source);
    }
  }
}

export async function refreshVisibleSources(user: CalendarUser): Promise<void> {
  const sources = await listVisibleSources(user);
  for (const source of sources) {
    await refreshSource(source);
  }
}
