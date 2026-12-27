import { z } from "zod";
import { addDaysIso, isIsoDate } from "@/modules/calendar/range";
import { zonedDayStart, zonedLocalToUtc } from "@/modules/calendar/timezone";

const visibilitySchema = z.enum(["private", "household"]);

export const eventFieldsSchema = z.object({
  title: z.string().trim().min(1).max(200),
  allDay: z.boolean(),
  location: z.string().trim().max(300),
  notes: z.string().trim().max(4000),
  visibility: visibilitySchema,
  bookId: z.string().uuid().nullable(),
});

export const sourceFieldsSchema = z.object({
  name: z.string().trim().min(1).max(120),
  url: z.string().trim().min(1).max(2000),
  visibility: visibilitySchema,
});

export type EventWriteInput = {
  title: string;
  startsAt: Date;
  endsAt: Date;
  allDay: boolean;
  location: string;
  notes: string;
  visibility: "private" | "household";
  bookId: string | null;
};

function readString(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function readBookId(formData: FormData): string | null {
  const value = readString(formData, "bookId").trim();
  return value.length > 0 ? value : null;
}

export function parseEventForm(
  formData: FormData,
  timeZone: string,
): EventWriteInput {
  const fields = eventFieldsSchema.parse({
    title: readString(formData, "title"),
    allDay: readString(formData, "allDay") === "on" || readString(formData, "allDay") === "true",
    location: readString(formData, "location"),
    notes: readString(formData, "notes"),
    visibility: readString(formData, "visibility") || "private",
    bookId: readBookId(formData),
  });

  let startsAt: Date;
  let endsAt: Date;

  if (fields.allDay) {
    const startDate = readString(formData, "startDate");
    const endDate = readString(formData, "endDate") || startDate;
    if (!isIsoDate(startDate) || !isIsoDate(endDate)) {
      throw new Error("Invalid event dates");
    }
    startsAt = zonedDayStart(startDate, timeZone);
    endsAt = zonedDayStart(addDaysIso(endDate, 1), timeZone);
  } else {
    const startLocal = readString(formData, "startsAt");
    const endLocal = readString(formData, "endsAt");
    const startMatch = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(startLocal);
    const endMatch = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})/.exec(endLocal);
    if (!startMatch || !endMatch) {
      throw new Error("Invalid event times");
    }
    startsAt = zonedLocalToUtc(startMatch[1], startMatch[2], timeZone);
    endsAt = zonedLocalToUtc(endMatch[1], endMatch[2], timeZone);
  }

  if (!(endsAt.getTime() > startsAt.getTime())) {
    throw new Error("Event end must be after start");
  }

  return { ...fields, startsAt, endsAt };
}

export function parseSourceForm(formData: FormData) {
  return sourceFieldsSchema.parse({
    name: readString(formData, "name"),
    url: readString(formData, "url"),
    visibility: readString(formData, "visibility") || "household",
  });
}
