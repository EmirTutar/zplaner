const notebookCovers = ["teal", "sand", "ink", "rose", "moss"] as const;

export type NotebookCover = (typeof notebookCovers)[number];

export function notebookCoverFromId(id: string): NotebookCover {
  let hash = 0;
  for (const char of id) {
    hash = (hash + char.charCodeAt(0)) % notebookCovers.length;
  }
  return notebookCovers[hash] ?? "teal";
}
