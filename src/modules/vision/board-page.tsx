import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import glass from "@/components/glass/glass.module.css";
import { requireUser } from "@/modules/auth/session";
import {
  deleteBoard,
  renameBoard,
  setBoardVisibility,
} from "@/modules/vision/actions";
import { BoardCanvas } from "@/modules/vision/board-canvas";
import { getReadableBoard, listBoardItems } from "@/modules/vision/queries";

export default async function BoardPage({ boardId }: { boardId: string }) {
  const user = await requireUser();
  const t = await getTranslations("vision");
  const board = await getReadableBoard(user, boardId);
  if (!board) {
    notFound();
  }
  const items = await listBoardItems(user, board.id);

  return (
    <div className="space-y-4">
      <section className={`${glass.pane} space-y-3 p-5`}>
        <Link href="/vision" className="text-sm opacity-70">
          {t("back")}
        </Link>
        <form action={renameBoard} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="boardId" value={board.id} />
          <input
            name="title"
            defaultValue={board.title}
            required
            maxLength={80}
            aria-label={t("rename")}
            className="min-w-48 flex-1 rounded-full border border-white/40 bg-white/50 px-4 py-2 text-xl font-semibold"
          />
          <button className="rounded-full border border-white/40 px-4 py-2 text-sm">
            {t("rename")}
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          <form action={setBoardVisibility} className="flex gap-2">
            <input type="hidden" name="boardId" value={board.id} />
            <select
              name="visibility"
              defaultValue={board.visibility}
              aria-label={t("visibility")}
              className="rounded-full border border-white/40 bg-white/50 px-3 py-2 text-sm"
            >
              <option value="private">{t("private")}</option>
              <option value="household">{t("household")}</option>
            </select>
            <button className="rounded-full border border-white/40 px-3 py-2 text-sm">
              {t("save")}
            </button>
          </form>
          <form action={deleteBoard}>
            <input type="hidden" name="boardId" value={board.id} />
            <button className="rounded-full px-3 py-2 text-sm text-red-700">{t("delete")}</button>
          </form>
        </div>
      </section>
      <BoardCanvas
        key={items
          .map(
            (item) =>
              `${item.id}:${item.x}:${item.y}:${item.w}:${item.h}:${item.z}:${JSON.stringify(item.payload)}`,
          )
          .join("|")}
        boardId={board.id}
        items={items}
        labels={{
          addImage: t("addImage"),
          addQuote: t("addQuote"),
          addGoal: t("addGoal"),
          addColor: t("addColor"),
          quoteDefault: t("quoteDefault"),
          goalDefault: t("goalDefault"),
          uploadTooLarge: t("uploadTooLarge"),
          uploadFailed: t("uploadFailed"),
          imagePlaceholder: t("imagePlaceholder"),
          layerUp: t("layerUp"),
          layerDown: t("layerDown"),
          resize: t("resize"),
          move: t("move"),
          removeItem: t("removeItem"),
          done: t("done"),
          colorLabel: t("colorLabel"),
        }}
      />
    </div>
  );
}
