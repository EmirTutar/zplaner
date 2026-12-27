import { canReadContent, type Visibility } from "@/db/queries/access";
import { isAgendaBookKind } from "@/modules/agenda/kinds";

export type AgendaShelfBook = {
  id: string;
  kind: string;
  ownerId: string;
  visibility: Visibility;
};

export function booksForAgendaShelf<T extends AgendaShelfBook>(
  books: T[],
  userId: string,
  memberIds: string[],
): T[] {
  return books.filter(
    (book) =>
      isAgendaBookKind(book.kind) &&
      canReadContent({
        userId,
        ownerId: book.ownerId,
        visibility: book.visibility,
        memberIds,
      }),
  );
}
