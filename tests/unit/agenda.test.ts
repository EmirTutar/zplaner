import { describe, expect, it } from "vitest";
import { agendaBookKinds, isAgendaBookKind } from "@/modules/agenda/kinds";
import { booksForAgendaShelf } from "@/modules/agenda/shelf-books";
import { findPageByDateKey, nextPageSort, sortAgendaPages } from "@/modules/agenda/pages";
import {
  dateKeyFromPageDate,
  isDateKey,
  pageDateFromDateKey,
  toDateKey,
} from "@/modules/agenda/dates";
import { isAgendaBookCover } from "@/modules/agenda/covers";

describe("agendaBookKinds", () => {
  it("allows time and topic books", () => {
    expect(agendaBookKinds).toEqual(["time", "topic"]);
  });

  it("rejects notebooks", () => {
    expect(isAgendaBookKind("notes")).toBe(false);
    expect(isAgendaBookKind("time")).toBe(true);
    expect(isAgendaBookKind("topic")).toBe(true);
  });
});

describe("booksForAgendaShelf", () => {
  const members = ["owner", "member"];
  const books = [
    {
      id: "time-private",
      kind: "time",
      ownerId: "owner",
      visibility: "private" as const,
    },
    {
      id: "topic-household",
      kind: "topic",
      ownerId: "owner",
      visibility: "household" as const,
    },
    {
      id: "notes-household",
      kind: "notes",
      ownerId: "owner",
      visibility: "household" as const,
    },
    {
      id: "other-private",
      kind: "time",
      ownerId: "other",
      visibility: "private" as const,
    },
  ];

  it("keeps visible time and topic books and hides notebooks", () => {
    expect(booksForAgendaShelf(books, "owner", members).map((book) => book.id)).toEqual([
      "time-private",
      "topic-household",
    ]);
  });

  it("shows household books to every member and hides another member's private book", () => {
    expect(booksForAgendaShelf(books, "member", members).map((book) => book.id)).toEqual([
      "topic-household",
    ]);
  });
});

describe("sortAgendaPages", () => {
  it("orders time pages by date", () => {
    const pages = [
      { id: "b", title: "Later", pageDate: new Date("2026-12-28T12:00:00.000Z"), sort: 0 },
      { id: "a", title: "Earlier", pageDate: new Date("2026-12-27T12:00:00.000Z"), sort: 1 },
    ];
    expect(sortAgendaPages("time", pages).map((page) => page.id)).toEqual(["a", "b"]);
  });

  it("orders topic pages by sort then title", () => {
    const pages = [
      { id: "b", title: "Beta", pageDate: null, sort: 1 },
      { id: "c", title: "Alpha", pageDate: null, sort: 1 },
      { id: "a", title: "Zed", pageDate: null, sort: 0 },
    ];
    expect(sortAgendaPages("topic", pages).map((page) => page.id)).toEqual(["a", "c", "b"]);
  });

  it("finds an existing time page for a date key", () => {
    const pages = [
      { id: "today", pageDate: pageDateFromDateKey("2026-12-27") },
      { id: "other", pageDate: pageDateFromDateKey("2026-12-28") },
    ];
    expect(findPageByDateKey(pages, "2026-12-27")?.id).toBe("today");
  });

  it("starts sort at zero and then increments", () => {
    expect(nextPageSort([])).toBe(0);
    expect(nextPageSort([{ sort: 0 }, { sort: 2 }])).toBe(3);
  });
});

describe("agenda dates", () => {
  it("builds a date key in the account timezone", () => {
    expect(toDateKey(new Date("2026-12-26T23:30:00.000Z"), "Europe/Berlin")).toBe("2026-12-27");
  });

  it("round-trips a date key through page_date", () => {
    const stored = pageDateFromDateKey("2026-12-27");
    expect(dateKeyFromPageDate(stored)).toBe("2026-12-27");
  });

  it("accepts only ISO date keys", () => {
    expect(isDateKey("2026-12-27")).toBe(true);
    expect(isDateKey("27.12.2026")).toBe(false);
  });
});

describe("agendaBookCovers", () => {
  it("accepts the shelf cover colours", () => {
    expect(isAgendaBookCover("teal")).toBe(true);
    expect(isAgendaBookCover("gold")).toBe(false);
  });
});
