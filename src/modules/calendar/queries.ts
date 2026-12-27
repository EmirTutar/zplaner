import "server-only";

import { and, eq, gt, lt } from "drizzle-orm";
import { db } from "@/db/client";
import { canEditContent, canReadContent } from "@/db/queries/access";
import {
  books,
  events,
  icalEvents,
  icalSources,
  memberships,
} from "@/db/schema";
import { isAgendaBookKind } from "@/modules/agenda/kinds";
import { expandEventsForRange } from "@/modules/calendar/expand";
import {
  addDaysIso,
  visibleIsoDays,
  type CalendarView,
} from "@/modules/calendar/range";
import { isoDateInZone, zonedDayStart } from "@/modules/calendar/timezone";

export type CalendarUser = {
  id: string;
  householdId: string;
  timezone: string;
  locale: string;
};

export type CalendarItem = {
  key: string;
  kind: "own" | "ical";
  id: string;
  title: string;
  startsAt: Date;
  endsAt: Date;
  allDay: boolean;
  location: string;
  notes: string;
  visibility: "private" | "household" | null;
  bookId: string | null;
  sourceName: string | null;
  canEdit: boolean;
};

export type CalendarBookOption = {
  id: string;
  title: string;
};

export type CalendarSourceItem = {
  id: string;
  name: string;
  url: string;
  visibility: "private" | "household";
  lastFetchedAt: Date | null;
  lastError: string | null;
  canEdit: boolean;
};

export async function householdMemberIds(householdId: string): Promise<string[]> {
  const rows = await db
    .select({ userId: memberships.userId })
    .from(memberships)
    .where(eq(memberships.householdId, householdId));
  return rows.map((row) => row.userId);
}

function accessFor(
  user: CalendarUser,
  memberIds: string[],
  ownerId: string,
  visibility: "private" | "household",
) {
  return {
    userId: user.id,
    ownerId,
    visibility,
    memberIds,
  };
}

export async function listVisibleSources(user: CalendarUser) {
  const memberIds = await householdMemberIds(user.householdId);
  const rows = await db
    .select()
    .from(icalSources)
    .where(eq(icalSources.householdId, user.householdId));

  return rows.filter((row) =>
    canReadContent(accessFor(user, memberIds, row.ownerId, row.visibility)),
  );
}

export async function listCalendarBooks(
  user: CalendarUser,
): Promise<CalendarBookOption[]> {
  const memberIds = await householdMemberIds(user.householdId);
  const rows = await db
    .select()
    .from(books)
    .where(eq(books.householdId, user.householdId));

  return rows
    .filter(
      (row) =>
        isAgendaBookKind(row.kind) &&
        canReadContent(accessFor(user, memberIds, row.ownerId, row.visibility)),
    )
    .map((row) => ({ id: row.id, title: row.title }));
}

export async function loadCalendar(
  user: CalendarUser,
  view: CalendarView,
  dateIso: string,
) {
  const memberIds = await householdMemberIds(user.householdId);
  const days = visibleIsoDays(view, dateIso);
  const rangeStart = zonedDayStart(days[0] ?? dateIso, user.timezone);
  const rangeEnd = zonedDayStart(
    addDaysIso(days[days.length - 1] ?? dateIso, 1),
    user.timezone,
  );

  const ownRows = await db
    .select()
    .from(events)
    .where(
      and(
        eq(events.householdId, user.householdId),
        lt(events.startsAt, rangeEnd),
        gt(events.endsAt, rangeStart),
      ),
    );

  const ownItems: CalendarItem[] = ownRows
    .filter((row) =>
      canReadContent(accessFor(user, memberIds, row.ownerId, row.visibility)),
    )
    .map((row) => ({
      key: `own:${row.id}`,
      kind: "own" as const,
      id: row.id,
      title: row.title,
      startsAt: row.startsAt,
      endsAt: row.endsAt,
      allDay: row.allDay,
      location: row.location,
      notes: row.notes,
      visibility: row.visibility,
      bookId: row.bookId,
      sourceName: null,
      canEdit: canEditContent(
        accessFor(user, memberIds, row.ownerId, row.visibility),
      ),
    }));

  const sourceRows = await db
    .select()
    .from(icalSources)
    .where(eq(icalSources.householdId, user.householdId));
  const visibleSources = sourceRows.filter((row) =>
    canReadContent(accessFor(user, memberIds, row.ownerId, row.visibility)),
  );

  const icalItems: CalendarItem[] = [];
  for (const source of visibleSources) {
    const stored = await db
      .select()
      .from(icalEvents)
      .where(eq(icalEvents.sourceId, source.id));
    const ics = stored.find((row) => row.raw.length > 0)?.raw;
    if (ics) {
      const expanded = expandEventsForRange(ics, rangeStart, rangeEnd);
      for (const instance of expanded) {
        icalItems.push({
          key: `ical:${source.id}:${instance.uid}:${instance.startsAt.toISOString()}`,
          kind: "ical",
          id: `${source.id}:${instance.uid}:${instance.startsAt.toISOString()}`,
          title: instance.title,
          startsAt: instance.startsAt,
          endsAt: instance.endsAt,
          allDay: instance.allDay,
          location: instance.location,
          notes: instance.notes,
          visibility: source.visibility,
          bookId: null,
          sourceName: source.name,
          canEdit: false,
        });
      }
      continue;
    }

    for (const row of stored) {
      if (row.startsAt < rangeEnd && row.endsAt > rangeStart) {
        icalItems.push({
          key: `ical:${row.id}`,
          kind: "ical",
          id: row.id,
          title: row.title,
          startsAt: row.startsAt,
          endsAt: row.endsAt,
          allDay: row.allDay,
          location: "",
          notes: "",
          visibility: source.visibility,
          bookId: null,
          sourceName: source.name,
          canEdit: false,
        });
      }
    }
  }

  const items = [...ownItems, ...icalItems].sort(
    (left, right) => left.startsAt.getTime() - right.startsAt.getTime(),
  );

  const sources: CalendarSourceItem[] = visibleSources.map((row) => ({
    id: row.id,
    name: row.name,
    url: row.url,
    visibility: row.visibility,
    lastFetchedAt: row.lastFetchedAt,
    lastError: row.lastError,
    canEdit: canEditContent(
      accessFor(user, memberIds, row.ownerId, row.visibility),
    ),
  }));

  return { days, rangeStart, rangeEnd, items, sources };
}

export async function getOwnEvent(user: CalendarUser, eventId: string) {
  const memberIds = await householdMemberIds(user.householdId);
  const [row] = await db
    .select()
    .from(events)
    .where(and(eq(events.id, eventId), eq(events.householdId, user.householdId)))
    .limit(1);
  if (
    !row ||
    !canReadContent(accessFor(user, memberIds, row.ownerId, row.visibility))
  ) {
    return null;
  }
  return {
    ...row,
    canEdit: canEditContent(
      accessFor(user, memberIds, row.ownerId, row.visibility),
    ),
  };
}

export function itemOccursOnDay(
  item: CalendarItem,
  isoDate: string,
  timeZone: string,
): boolean {
  const dayStart = zonedDayStart(isoDate, timeZone);
  const dayEnd = zonedDayStart(addDaysIso(isoDate, 1), timeZone);
  return item.startsAt < dayEnd && item.endsAt > dayStart;
}

export function itemDayIso(item: CalendarItem, timeZone: string): string {
  return isoDateInZone(item.startsAt, timeZone);
}
