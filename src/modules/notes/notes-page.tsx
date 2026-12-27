import Link from "next/link";
import { getTranslations } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";
import { requireUser } from "@/modules/auth/session";
import { CreateNotebookForm } from "@/modules/notes/create-notebook-form";
import { EmptyShelf } from "@/modules/notes/empty-shelf";
import { notebookCoverFromId } from "@/modules/notes/notebook-cover";
import styles from "@/modules/notes/notes.module.css";
import { listNotebooks } from "@/modules/notes/queries";

export default async function NotesPage() {
  const user = await requireUser();
  const t = await getTranslations("notes");
  const common = await getTranslations("common");
  const notebooks = await listNotebooks(user);
  const formLabels = {
    createNotebook: t("createNotebook"),
    notebookTitle: t("notebookTitle"),
    visibility: t("visibility"),
    private: common("private"),
    household: common("household"),
    create: common("create"),
  };

  return (
    <div className="flex flex-col gap-6">
      {notebooks.length === 0 ? (
        <EmptyShelf empty={t("empty")} labels={formLabels} />
      ) : (
        <>
          <section className={`${glass.pane} p-6`}>
            <h1 className="text-3xl">{t("title")}</h1>
            <div className={`${styles.shelf} mt-6`}>
              {notebooks.map((notebook) => (
                <Link
                  key={notebook.id}
                  href={`/notes/${notebook.id}`}
                  title={t("openNotebook")}
                  aria-label={`${t("openNotebook")}: ${notebook.title}`}
                  className={styles.coverLink}
                >
                  <article
                    className={styles.cover}
                    data-cover={notebookCoverFromId(notebook.id)}
                  >
                    <h2 className={styles.title}>{notebook.title}</h2>
                    <p className={styles.meta}>
                      {notebook.visibility === "household"
                        ? common("household")
                        : common("private")}
                    </p>
                  </article>
                </Link>
              ))}
            </div>
          </section>
          <CreateNotebookForm labels={formLabels} />
        </>
      )}
    </div>
  );
}
