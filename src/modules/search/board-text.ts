export function boardItemSearchText(kind: string, payload: unknown): string {
  if (!payload || typeof payload !== "object") {
    return "";
  }
  if (kind !== "quote" && kind !== "goal") {
    return "";
  }
  const text = "text" in payload && typeof payload.text === "string" ? payload.text : "";
  const source =
    kind === "quote" && "source" in payload && typeof payload.source === "string"
      ? payload.source
      : "";
  return `${text} ${source}`.trim();
}
