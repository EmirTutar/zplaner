import { getTranslations } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";
import { requireUser } from "@/modules/auth/session";
import { BookCover } from "@/modules/agenda/book-cover";
import { CreateBookForm } from "@/modules/agenda/create-book-form";
import { EmptyShelf } from "@/modules/agenda/empty-shelf";
import { listAgendaBooks } from "@/modules/agenda/queries";
import styles from "@/modules/agenda/agenda.module.css";

export default async function AgendaPage() {
  const user = await requireUser();
  const books = await listAgendaBooks(user.id);
  const t = await getTranslations("agenda");
  const common = await getTranslations("common");

  return (
    <div className="space-y-5">
      <section className={`${glass.pane} p-6`}>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        {books.length === 0 ? (
          <div className="mt-5">
            <EmptyShelf line={t("empty")} createLabel={t("create")} />
          </div>
        ) : (
          <div className={`${styles.shelf} mt-6`}>
            {books.map((book) => (
              <BookCover
                key={book.id}
                book={book}
                kindLabel={book.kind === "time" ? t("kindTime") : t("kindTopic")}
                visibilityLabel={
                  book.visibility === "private" ? common("private") : common("household")
                }
                openLabel={t("open")}
              />
            ))}
          </div>
        )}
      </section>
      <CreateBookForm
        labels={{
          heading: t("createTitle"),
          name: t("name"),
          kind: t("kind"),
          kindTime: t("kindTime"),
          kindTopic: t("kindTopic"),
          visibility: t("visibility"),
          private: common("private"),
          household: common("household"),
          cover: t("cover"),
          covers: {
            teal: t("coverTeal"),
            sand: t("coverSand"),
            ink: t("coverInk"),
            rose: t("coverRose"),
          },
          submit: t("create"),
        }}
      />
    </div>
  );
}
