import type { AgendaBookKind } from "@/modules/agenda/kinds";
import { dateKeyFromPageDate } from "@/modules/agenda/dates";

export type AgendaPageRecord = {
  id: string;
  title: string;
  pageDate: Date | null;
  sort: number;
};

export function sortAgendaPages<T extends AgendaPageRecord>(
  kind: AgendaBookKind,
  pages: T[],
): T[] {
  const copy = [...pages];
  if (kind === "time") {
    return copy.sort((left, right) => {
      const leftTime = left.pageDate?.getTime() ?? 0;
      const rightTime = right.pageDate?.getTime() ?? 0;
      return leftTime - rightTime || left.title.localeCompare(right.title);
    });
  }
  return copy.sort(
    (left, right) => left.sort - right.sort || left.title.localeCompare(right.title),
  );
}

export function findPageByDateKey<T extends { pageDate: Date | null }>(
  pages: T[],
  dateKey: string,
): T | undefined {
  return pages.find(
    (page) => page.pageDate !== null && dateKeyFromPageDate(page.pageDate) === dateKey,
  );
}

export function nextPageSort(pages: { sort: number }[]): number {
  if (pages.length === 0) {
    return 0;
  }
  return Math.max(...pages.map((page) => page.sort)) + 1;
}
