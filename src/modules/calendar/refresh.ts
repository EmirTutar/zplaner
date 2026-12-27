const REFRESH_AFTER_MS = 15 * 60 * 1000;

export function shouldRefresh(lastFetchedAt: Date | null, now: Date): boolean {
  if (lastFetchedAt === null) {
    return true;
  }
  return now.getTime() - lastFetchedAt.getTime() > REFRESH_AFTER_MS;
}
