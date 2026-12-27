import { Node, mergeAttributes } from "@tiptap/core";

export const NoteImage = Node.create({
  name: "image",
  group: "block",
  atom: true,
  draggable: true,

  addAttributes() {
    return {
      fileId: {
        default: null,
        parseHTML: (element) => element.getAttribute("data-file-id"),
        renderHTML: (attributes) => {
          if (typeof attributes.fileId !== "string" || !attributes.fileId) {
            return {};
          }
          return {
            "data-file-id": attributes.fileId,
            src: `/api/files/${attributes.fileId}`,
          };
        },
      },
      alt: {
        default: "",
      },
    };
  },

  parseHTML() {
    return [{ tag: "img[data-file-id]" }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["img", mergeAttributes(HTMLAttributes)];
  },
});
