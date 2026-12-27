export function normalizeCalendarUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) {
    throw new Error("Calendar URL is required");
  }

  const rewritten = trimmed.replace(/^webcal:/i, "https:");
  let parsed: URL;
  try {
    parsed = new URL(rewritten);
  } catch {
    throw new Error("Calendar URL is invalid");
  }

  if (parsed.protocol !== "https:") {
    throw new Error("Calendar URL must be https or webcal");
  }

  return parsed.toString();
}
