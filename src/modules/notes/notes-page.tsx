import Link from "next/link";
import { getTranslations } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";
import { requireUser } from "@/modules/auth/session";
import { CreateNotebookForm } from "@/modules/notes/create-notebook-form";
import { EmptyShelf } from "@/modules/notes/empty-shelf";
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
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      {notebooks.length === 0 ? (
        <EmptyShelf empty={t("empty")} labels={formLabels} />
      ) : (
        <>
          <CreateNotebookForm labels={formLabels} />
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {notebooks.map((notebook) => (
              <li key={notebook.id}>
                <Link
                  href={`/notes/${notebook.id}`}
                  title={t("openNotebook")}
                  className={`${glass.pane} flex min-h-36 flex-col justify-between p-4 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-[cubic-bezier(0.2,0.9,0.25,1)] motion-safe:hover:-translate-y-1`}
                >
                  <span className="text-lg font-semibold">{notebook.title}</span>
                  <span className="text-sm opacity-70">
                    {notebook.visibility === "household"
                      ? common("household")
                      : common("private")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
