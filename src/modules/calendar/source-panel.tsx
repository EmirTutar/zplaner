import {
  createSource,
  deleteSource,
  refreshSources,
} from "@/modules/calendar/actions";
import glass from "@/components/glass/glass.module.css";
import styles from "@/modules/calendar/calendar.module.css";
import type { CalendarLabels } from "@/modules/calendar/event-form";
import type { CalendarSourceItem } from "@/modules/calendar/queries";
import type { CalendarView } from "@/modules/calendar/range";

export function SourcePanel({
  labels,
  sources,
  view,
  date,
}: {
  labels: CalendarLabels;
  sources: CalendarSourceItem[];
  view: CalendarView;
  date: string;
}) {
  return (
    <section className={styles.sources} aria-labelledby="calendar-sources">
      <div className={styles.row}>
        <h2 id="calendar-sources" className="text-lg font-semibold">
          {labels.sources}
        </h2>
        <form action={refreshSources}>
          <input type="hidden" name="view" value={view} />
          <input type="hidden" name="date" value={date} />
          <button className={glass.btnGlass} type="submit">
            {labels.refresh}
          </button>
        </form>
      </div>
      {sources.map((source) => (
        <div key={source.id} className={styles.sourceRow}>
          <strong>{source.name}</strong>
          <span className={styles.sourceUrl}>{source.url}</span>
          {source.lastError ? (
            <p className={styles.error}>
              {labels.lastError}: {source.lastError}
            </p>
          ) : null}
          <div className={styles.row}>
            <form action={refreshSources}>
              <input type="hidden" name="sourceId" value={source.id} />
              <input type="hidden" name="view" value={view} />
              <input type="hidden" name="date" value={date} />
              <button className={glass.btnGlass} type="submit">
                {labels.refresh}
              </button>
            </form>
            {source.canEdit ? (
              <form action={deleteSource}>
                <input type="hidden" name="sourceId" value={source.id} />
                <button className={glass.btnDanger} type="submit">
                  {labels.delete}
                </button>
              </form>
            ) : null}
          </div>
        </div>
      ))}
      <form className={styles.form} action={createSource}>
        <h3 className="font-medium">{labels.addSource}</h3>
        <label>
          {labels.sourceName}
          <input name="name" required maxLength={120} />
        </label>
        <label>
          {labels.sourceUrl}
          <input name="url" required maxLength={2000} placeholder="https://" />
        </label>
        <label>
          {labels.visibility}
          <select name="visibility" defaultValue="household">
            <option value="private">{labels.private}</option>
            <option value="household">{labels.household}</option>
          </select>
        </label>
        <button className={glass.btnPrimary} type="submit">
          {labels.addSource}
        </button>
      </form>
    </section>
  );
}
