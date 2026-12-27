import { Sparkles } from "lucide-react";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";
import { requireUser } from "@/modules/auth/session";
import styles from "@/modules/vision/vision.module.css";
import {
  createBoard,
  deleteBoard,
  renameBoard,
  setBoardVisibility,
} from "@/modules/vision/actions";
import { listVisibleBoards } from "@/modules/vision/queries";

export default async function VisionPage() {
  const user = await requireUser();
  const t = await getTranslations("vision");
  const boards = await listVisibleBoards(user);

  return (
    <div className="space-y-4">
      <section className={`${glass.pane} p-6`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl">{t("title")}</h1>
            <p className="mt-2 opacity-75">{t("lead")}</p>
          </div>
          <form action={createBoard} className="flex flex-wrap items-end gap-2">
            <label className="text-sm">
              {t("titleLabel")}
              <input
                name="title"
                required
                maxLength={80}
                placeholder={t("titlePlaceholder")}
                className="mt-1 block rounded-full border border-white/40 bg-white/50 px-4 py-2"
              />
            </label>
            <label className="text-sm">
              {t("visibility")}
              <select
                name="visibility"
                defaultValue="private"
                className="mt-1 block rounded-full border border-white/40 bg-white/50 px-4 py-2"
              >
                <option value="private">{t("private")}</option>
                <option value="household">{t("household")}</option>
              </select>
            </label>
            <button className={glass.btnPrimary} type="submit">
              {t("create")}
            </button>
          </form>
        </div>
      </section>

      {boards.length === 0 ? (
        <section className={`${glass.pane} grid place-items-center gap-3 p-10 text-center`}>
          <span className={glass.iconMark}>
            <Sparkles size={20} />
          </span>
          <p>{t("empty")}</p>
          <form action={createBoard}>
            <input type="hidden" name="title" value={t("untitled")} />
            <input type="hidden" name="visibility" value="private" />
            <button className={glass.btnPrimary} type="submit">
              {t("emptyAction")}
            </button>
          </form>
        </section>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {boards.map((board, index) => (
            <li
              key={board.id}
              className={`${glass.pane} ${styles.board} space-y-3 p-5`}
              data-tone={String(index % 3)}
            >
              <Link href={`/vision/${board.id}`} className={styles.title}>
                {board.title}
              </Link>
              <p className="text-sm opacity-70">
                {board.visibility === "household" ? t("household") : t("private")}
              </p>
              <form action={renameBoard} className="flex gap-2">
                <input type="hidden" name="boardId" value={board.id} />
                <input
                  name="title"
                  defaultValue={board.title}
                  required
                  maxLength={80}
                  aria-label={t("rename")}
                  className="min-w-0 flex-1 rounded-full border border-white/40 bg-white/50 px-3 py-1.5 text-sm"
                />
                <button className={glass.btnGlass} type="submit">
                  {t("rename")}
                </button>
              </form>
              <form action={setBoardVisibility} className="flex gap-2">
                <input type="hidden" name="boardId" value={board.id} />
                <select
                  name="visibility"
                  defaultValue={board.visibility}
                  aria-label={t("visibility")}
                  className="rounded-full border border-white/40 bg-white/50 px-3 py-1.5 text-sm"
                >
                  <option value="private">{t("private")}</option>
                  <option value="household">{t("household")}</option>
                </select>
                <button className={glass.btnGlass} type="submit">
                  {t("save")}
                </button>
              </form>
              <form action={deleteBoard}>
                <input type="hidden" name="boardId" value={board.id} />
                <button className={glass.btnDanger} type="submit">
                  {t("delete")}
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
