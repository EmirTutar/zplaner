type TextNode = {
  type?: unknown;
  text?: unknown;
  content?: unknown;
};

function walk(node: unknown, parts: string[]): void {
  if (node == null) {
    return;
  }
  if (Array.isArray(node)) {
    for (const child of node) {
      walk(child, parts);
    }
    return;
  }
  if (typeof node !== "object") {
    return;
  }
  const value = node as TextNode;
  if (typeof value.text === "string" && value.text.length > 0) {
    parts.push(value.text);
  }
  if (value.type === "hardBreak") {
    parts.push(" ");
  }
  walk(value.content, parts);
}

export function extractPlainText(docJson: unknown): string {
  const parts: string[] = [];
  walk(docJson, parts);
  return parts.join(" ").replace(/\s+/g, " ").trim();
}
