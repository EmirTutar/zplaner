"use client";

import { useEffect, useRef, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Redo2,
  Undo2,
} from "lucide-react";
import glass from "@/components/glass/glass.module.css";
import { saveNote } from "@/modules/notes/actions";
import { emptyNoteDoc } from "@/modules/notes/empty-doc";
import { NoteImage } from "@/modules/notes/image-node";

type EditorLabels = {
  noteTitle: string;
  save: string;
  saved: string;
  bold: string;
  italic: string;
  heading: string;
  bulletList: string;
  orderedList: string;
  undo: string;
  redo: string;
  editor: string;
  addImage: string;
  uploadTooLarge: string;
  uploadFailed: string;
};

function ToolbarButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      className={glass.btnIcon}
      data-active={active ? "true" : undefined}
    >
      {children}
    </button>
  );
}

export function NoteEditor({
  noteId,
  initialTitle,
  initialDoc,
  canEdit,
  labels,
}: {
  noteId: string;
  initialTitle: string;
  initialDoc: unknown;
  canEdit: boolean;
  labels: EditorLabels;
}) {
  const [title, setTitle] = useState(initialTitle);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const editorRef = useRef<ReturnType<typeof useEditor>>(null);
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editable: canEdit,
    extensions: [StarterKit, NoteImage],
    content: (initialDoc as object) ?? emptyNoteDoc,
    editorProps: {
      attributes: {
        class: "min-h-64 outline-none",
        "aria-label": labels.editor,
      },
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  async function persist() {
    const current = editorRef.current;
    if (!current || !canEdit) {
      return;
    }
    setStatus("saving");
    await saveNote({
      noteId,
      title: title.trim() || initialTitle,
      docJson: JSON.stringify(current.getJSON()),
    });
    setStatus("saved");
  }

  async function onPickImage(file: File) {
    if (!editor || !canEdit) {
      return;
    }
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
    editor
      .chain()
      .focus()
      .insertContent({
        type: "image",
        attrs: { fileId: data.id, alt: file.name },
      })
      .run();
  }

  if (!editor) {
    return <div className={`${glass.pane} min-h-80 p-4`} />;
  }

  return (
    <div className={`${glass.pane} flex flex-col gap-3 p-4`}>
      <label className="block text-sm">
        {labels.noteTitle}
        <input
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          disabled={!canEdit}
          maxLength={200}
          className="mt-1 w-full rounded-full border border-white/40 bg-white/50 px-4 py-2 text-base"
        />
      </label>
      {canEdit ? (
        <div className={`${glass.surface} flex flex-wrap items-center gap-1 p-1`}>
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
          <ToolbarButton
            label={labels.bold}
            active={editor.isActive("bold")}
            onClick={() => editor.chain().focus().toggleBold().run()}
          >
            <Bold size={18} />
          </ToolbarButton>
          <ToolbarButton
            label={labels.italic}
            active={editor.isActive("italic")}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          >
            <Italic size={18} />
          </ToolbarButton>
          <ToolbarButton
            label={labels.heading}
            active={editor.isActive("heading", { level: 2 })}
            onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          >
            <Heading2 size={18} />
          </ToolbarButton>
          <ToolbarButton
            label={labels.bulletList}
            active={editor.isActive("bulletList")}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <List size={18} />
          </ToolbarButton>
          <ToolbarButton
            label={labels.orderedList}
            active={editor.isActive("orderedList")}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrdered size={18} />
          </ToolbarButton>
          <ToolbarButton label={labels.addImage} onClick={() => fileInput.current?.click()}>
            <ImagePlus size={18} />
          </ToolbarButton>
          <ToolbarButton
            label={labels.undo}
            onClick={() => editor.chain().focus().undo().run()}
          >
            <Undo2 size={18} />
          </ToolbarButton>
          <ToolbarButton
            label={labels.redo}
            onClick={() => editor.chain().focus().redo().run()}
          >
            <Redo2 size={18} />
          </ToolbarButton>
        </div>
      ) : null}
      <div className="max-w-3xl text-base leading-7 [&_.ProseMirror_h2]:text-xl [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_img]:my-3 [&_.ProseMirror_img]:max-h-80 [&_.ProseMirror_img]:rounded-2xl [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-6 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-6">
        <EditorContent editor={editor} />
      </div>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      {canEdit ? (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              void persist();
            }}
            className={glass.btnPrimary}
          >
            {labels.save}
          </button>
          {status === "saved" ? (
            <span className="text-sm opacity-70">{labels.saved}</span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
