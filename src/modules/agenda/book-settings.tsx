import { Trash2 } from "lucide-react";
import glass from "@/components/glass/glass.module.css";
import { deleteBook, renameBook } from "@/modules/agenda/actions";
import styles from "@/modules/agenda/agenda.module.css";
import { agendaBookCovers } from "@/modules/agenda/covers";
import type { AgendaBook } from "@/modules/agenda/queries";

export function BookSettings({
  book,
  labels,
}: {
  book: AgendaBook;
  labels: {
    heading: string;
    name: string;
    visibility: string;
    private: string;
    household: string;
    cover: string;
    covers: Record<(typeof agendaBookCovers)[number], string>;
    save: string;
    delete: string;
    deleteHint: string;
  };
}) {
  if (!book.canEdit) {
    return null;
  }

  return (
    <section className={`${glass.pane} space-y-4 p-6`}>
      <h2 className="text-lg font-semibold">{labels.heading}</h2>
      <form action={renameBook} className="space-y-4">
        <input type="hidden" name="bookId" value={book.id} />
        <label className="block text-sm">
          {labels.name}
          <input
            name="title"
            required
            maxLength={120}
            defaultValue={book.title}
            className={styles.field}
          />
        </label>
        <fieldset>
          <legend className="text-sm">{labels.visibility}</legend>
          <div className={`${styles.choice} mt-2`}>
            <label>
              <input
                type="radio"
                name="visibility"
                value="private"
                defaultChecked={book.visibility === "private"}
              />
              {labels.private}
            </label>
            <label>
              <input
                type="radio"
                name="visibility"
                value="household"
                defaultChecked={book.visibility === "household"}
              />
              {labels.household}
            </label>
          </div>
        </fieldset>
        <fieldset>
          <legend className="text-sm">{labels.cover}</legend>
          <div className={`${styles.choice} mt-2`}>
            {agendaBookCovers.map((cover) => (
              <label key={cover}>
                <input
                  type="radio"
                  name="cover"
                  value={cover}
                  defaultChecked={book.cover === cover}
                />
                {labels.covers[cover]}
              </label>
            ))}
          </div>
        </fieldset>
        <button className={glass.btnPrimary} type="submit">
          {labels.save}
        </button>
      </form>
      <form action={deleteBook}>
        <input type="hidden" name="bookId" value={book.id} />
        <button
          className={glass.btnDanger}
          type="submit"
          title={labels.deleteHint}
          aria-label={labels.delete}
        >
          <Trash2 size={16} className="mr-2 inline" aria-hidden="true" />
          {labels.delete}
        </button>
      </form>
    </section>
  );
}
