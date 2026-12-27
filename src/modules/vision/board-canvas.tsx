"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  ImagePlus,
  Quote,
  Target,
  Trash2,
} from "lucide-react";
import glass from "@/components/glass/glass.module.css";
import {
  bringBoardItemForward,
  createBoardItem,
  deleteBoardItem,
  sendBoardItemBackward,
  updateBoardItemBox,
  updateBoardItemPayload,
} from "@/modules/vision/actions";
import { clampItemBox, type BoardItemKind } from "@/modules/vision/items";
import type { BoardItemRecord } from "@/modules/vision/types";
import type {
  ColorPayload,
  GoalPayload,
  ImagePayload,
  QuotePayload,
} from "@/modules/vision/payload";

type Labels = {
  addImage: string;
  addQuote: string;
  addGoal: string;
  addColor: string;
  quoteDefault: string;
  goalDefault: string;
  uploadTooLarge: string;
  uploadFailed: string;
  imagePlaceholder: string;
  layerUp: string;
  layerDown: string;
  resize: string;
  move: string;
  removeItem: string;
  done: string;
  colorLabel: string;
};

type DragState = {
  id: string;
  mode: "move" | "resize";
  startX: number;
  startY: number;
  origin: BoardItemRecord;
  latest?: BoardItemRecord;
};

export function BoardCanvas({
  boardId,
  items: initialItems,
  labels,
}: {
  boardId: string;
  items: BoardItemRecord[];
  labels: Labels;
}) {
  const router = useRouter();
  const [items, setItems] = useState(initialItems);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const [pending, startTransition] = useTransition();
  const drag = useRef<DragState | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const persistBox = useCallback(
    (item: BoardItemRecord) => {
      const box = clampItemBox(item);
      startTransition(async () => {
        await updateBoardItemBox({
          boardId,
          itemId: item.id,
          x: box.x,
          y: box.y,
          w: box.w,
          h: box.h,
          z: item.z,
        });
        router.refresh();
      });
    },
    [boardId, router],
  );

  useEffect(() => {
    function handleMove(event: PointerEvent) {
      const state = drag.current;
      if (!state) {
        return;
      }
      const dx = event.clientX - state.startX;
      const dy = event.clientY - state.startY;
      const latest =
        state.mode === "move"
          ? { ...state.origin, x: state.origin.x + dx, y: state.origin.y + dy }
          : {
              ...state.origin,
              ...clampItemBox({
                x: state.origin.x,
                y: state.origin.y,
                w: state.origin.w + dx,
                h: state.origin.h + dy,
              }),
            };
      drag.current = { ...state, latest };
      setItems((current) =>
        current.map((item) => (item.id === state.id ? { ...item, ...latest } : item)),
      );
    }

    function handleUp() {
      const state = drag.current;
      drag.current = null;
      if (!state) {
        return;
      }
      persistBox(state.latest ?? state.origin);
    }

    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [persistBox]);

  function onPointerDown(
    event: React.PointerEvent<HTMLElement>,
    item: BoardItemRecord,
    mode: "move" | "resize",
  ) {
    event.preventDefault();
    event.stopPropagation();
    setSelectedId(item.id);
    drag.current = {
      id: item.id,
      mode,
      startX: event.clientX,
      startY: event.clientY,
      origin: item,
    };
    const maxZ = items.reduce((max, current) => Math.max(max, current.z), 0);
    if (item.z < maxZ) {
      const next = items.map((current) =>
        current.id === item.id ? { ...current, z: maxZ + 1 } : current,
      );
      setItems(next);
      persistBox({ ...item, z: maxZ + 1 });
    }
  }

  async function addKind(kind: BoardItemKind, payload?: unknown) {
    setError(null);
    startTransition(async () => {
      await createBoardItem({ boardId, kind, payload });
      router.refresh();
    });
  }

  async function onPickImage(file: File) {
    setError(null);
    if (file.size > 2 * 1024 * 1024) {
      setError(labels.uploadTooLarge);
      return;
    }
    const body = new FormData();
    body.set("file", file);
    const response = await fetch("/api/files", { method: "POST", body });
    const data = (await response.json()) as { id?: string; error?: string };
    if (!response.ok || !data.id) {
      setError(
        data.error?.includes("2 MB") ? labels.uploadTooLarge : labels.uploadFailed,
      );
      return;
    }
    await addKind("image", { fileId: data.id });
  }

  function savePayload(item: BoardItemRecord, payload: unknown) {
    startTransition(async () => {
      await updateBoardItemPayload({ boardId, itemId: item.id, payload });
      router.refresh();
    });
  }

  const selected = items.find((item) => item.id === selectedId) ?? null;
  const ordered = [...items].sort((a, b) => a.z - b.z);

  return (
    <div className="space-y-3">
      <div className={`${glass.surface} flex flex-wrap items-center gap-2 p-3`}>
        <input
          ref={fileInput}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) {
              void onPickImage(file);
            }
          }}
        />
        <button
          type="button"
          title={labels.addImage}
          aria-label={labels.addImage}
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white"
          onClick={() => fileInput.current?.click()}
        >
          <ImagePlus size={16} />
          {labels.addImage}
        </button>
        <button
          type="button"
          title={labels.addQuote}
          aria-label={labels.addQuote}
          className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/40 px-4 py-2 text-sm"
          onClick={() => void addKind("quote", { text: labels.quoteDefault })}
        >
          <Quote size={16} />
          {labels.addQuote}
        </button>
        <button
          type="button"
          title={labels.addGoal}
          aria-label={labels.addGoal}
          className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/40 px-4 py-2 text-sm"
          onClick={() => void addKind("goal", { text: labels.goalDefault, done: false })}
        >
          <Target size={16} />
          {labels.addGoal}
        </button>
        <label className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/40 px-4 py-2 text-sm">
          {labels.addColor}
          <input
            type="color"
            aria-label={labels.colorLabel}
            defaultValue="#0f6e62"
            className="h-6 w-8 cursor-pointer rounded-full border-0 bg-transparent"
            onChange={(event) => void addKind("color", { hex: event.target.value })}
          />
        </label>
        {selected ? (
          <>
            <button
              type="button"
              title={labels.layerUp}
              aria-label={labels.layerUp}
              className="rounded-full border border-white/40 bg-white/40 p-2"
              onClick={() =>
                startTransition(async () => {
                  await bringBoardItemForward({ boardId, itemId: selected.id });
                  router.refresh();
                })
              }
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              title={labels.layerDown}
              aria-label={labels.layerDown}
              className="rounded-full border border-white/40 bg-white/40 p-2"
              onClick={() =>
                startTransition(async () => {
                  await sendBoardItemBackward({ boardId, itemId: selected.id });
                  router.refresh();
                })
              }
            >
              <ArrowDown size={16} />
            </button>
            <button
              type="button"
              title={labels.removeItem}
              aria-label={labels.removeItem}
              className="rounded-full border border-white/40 bg-white/40 p-2 text-red-700"
              onClick={() =>
                startTransition(async () => {
                  await deleteBoardItem({ boardId, itemId: selected.id });
                  setSelectedId(null);
                  router.refresh();
                })
              }
            >
              <Trash2 size={16} />
            </button>
          </>
        ) : null}
        {pending ? <span className="text-xs opacity-60">…</span> : null}
      </div>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div
        className={`${glass.pane} relative min-h-[70dvh] overflow-auto`}
      >
        {ordered.map((item) => (
          <article
            key={item.id}
            className="absolute overflow-hidden rounded-[20px] border border-white/50 bg-white/55 shadow-sm"
            style={{
              left: item.x,
              top: item.y,
              width: item.w,
              height: item.h,
              zIndex: item.z,
              outline: selectedId === item.id ? "2px solid var(--accent)" : undefined,
            }}
            onPointerDown={(event) => onPointerDown(event, item, "move")}
          >
            <button
              type="button"
              title={labels.move}
              aria-label={labels.move}
              className="absolute top-1 left-1 z-10 rounded-full bg-white/70 p-1"
              onPointerDown={(event) => onPointerDown(event, item, "move")}
            >
              <GripVertical size={14} />
            </button>
            <ItemBody
              item={item}
              labels={labels}
              imageFailed={failedImages.includes(item.id)}
              onImageError={() =>
                setFailedImages((current) =>
                  current.includes(item.id) ? current : [...current, item.id],
                )
              }
              onPayload={(payload) => {
                setItems((current) =>
                  current.map((row) =>
                    row.id === item.id ? { ...row, payload: payload as BoardItemRecord["payload"] } : row,
                  ),
                );
                savePayload(item, payload);
              }}
            />
            <button
              type="button"
              title={labels.resize}
              aria-label={labels.resize}
              className="absolute right-1 bottom-1 h-4 w-4 cursor-nwse-resize rounded-sm bg-[var(--accent)]"
              onPointerDown={(event) => onPointerDown(event, item, "resize")}
            />
          </article>
        ))}
      </div>
    </div>
  );
}

function ItemBody({
  item,
  labels,
  imageFailed,
  onImageError,
  onPayload,
}: {
  item: BoardItemRecord;
  labels: Labels;
  imageFailed: boolean;
  onImageError: () => void;
  onPayload: (payload: unknown) => void;
}) {
  if (item.kind === "image") {
    const payload = item.payload as ImagePayload;
    if (imageFailed) {
      return (
        <p className="p-3 text-xs opacity-70">
          {labels.imagePlaceholder} {payload.fileId}
        </p>
      );
    }
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/api/files/${payload.fileId}`}
        alt={`${labels.imagePlaceholder} ${payload.fileId}`}
        className="h-full w-full object-cover"
        draggable={false}
        onError={onImageError}
      />
    );
  }

  if (item.kind === "quote") {
    const payload = item.payload as QuotePayload;
    return (
      <textarea
        className="h-full w-full resize-none bg-transparent p-3 text-sm italic outline-none"
        defaultValue={payload.text}
        onPointerDown={(event) => event.stopPropagation()}
        onBlur={(event) => {
          const text = event.target.value.trim();
          if (text && text !== payload.text) {
            onPayload({ ...payload, text });
          }
        }}
      />
    );
  }

  if (item.kind === "goal") {
    const payload = item.payload as GoalPayload;
    return (
      <div className="flex h-full flex-col gap-2 p-3" onPointerDown={(event) => event.stopPropagation()}>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={payload.done}
            onChange={(event) => onPayload({ ...payload, done: event.target.checked })}
          />
          {labels.done}
        </label>
        <textarea
          className="min-h-0 flex-1 resize-none bg-transparent text-sm outline-none"
          defaultValue={payload.text}
          onBlur={(event) => {
            const text = event.target.value.trim();
            if (text && text !== payload.text) {
              onPayload({ ...payload, text });
            }
          }}
        />
      </div>
    );
  }

  const payload = item.payload as ColorPayload;
  return (
    <label className="block h-full w-full" style={{ background: payload.hex }}>
      <span className="sr-only">{labels.colorLabel}</span>
      <input
        type="color"
        value={payload.hex}
        aria-label={labels.colorLabel}
        className="h-full w-full cursor-pointer opacity-0"
        onPointerDown={(event) => event.stopPropagation()}
        onChange={(event) => onPayload({ hex: event.target.value })}
      />
    </label>
  );
}
