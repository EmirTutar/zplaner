import glass from "@/components/glass/glass.module.css";
import { createBook } from "@/modules/agenda/actions";
import styles from "@/modules/agenda/agenda.module.css";
import { agendaBookCovers } from "@/modules/agenda/covers";

export function CreateBookForm({
  labels,
}: {
  labels: {
    heading: string;
    name: string;
    kind: string;
    kindTime: string;
    kindTopic: string;
    visibility: string;
    private: string;
    household: string;
    cover: string;
    covers: Record<(typeof agendaBookCovers)[number], string>;
    submit: string;
  };
}) {
  return (
    <form id="create-book" action={createBook} className={`${glass.pane} space-y-4 p-6`}>
      <h2 className="text-lg font-semibold">{labels.heading}</h2>
      <label className="block text-sm">
        {labels.name}
        <input name="title" required maxLength={120} className={styles.field} />
      </label>
      <fieldset>
        <legend className="text-sm">{labels.kind}</legend>
        <div className={`${styles.choice} mt-2`}>
          <label>
            <input type="radio" name="kind" value="time" defaultChecked />
            {labels.kindTime}
          </label>
          <label>
            <input type="radio" name="kind" value="topic" />
            {labels.kindTopic}
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm">{labels.visibility}</legend>
        <div className={`${styles.choice} mt-2`}>
          <label>
            <input type="radio" name="visibility" value="private" defaultChecked />
            {labels.private}
          </label>
          <label>
            <input type="radio" name="visibility" value="household" />
            {labels.household}
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend className="text-sm">{labels.cover}</legend>
        <div className={`${styles.choice} mt-2`}>
          {agendaBookCovers.map((cover, index) => (
            <label key={cover}>
              <input
                type="radio"
                name="cover"
                value={cover}
                defaultChecked={index === 0}
              />
              {labels.covers[cover]}
            </label>
          ))}
        </div>
      </fieldset>
      <button className={glass.btnPrimary} type="submit">
        {labels.submit}
      </button>
    </form>
  );
}
