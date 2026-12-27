export const dayparts = ["morning", "afternoon", "evening", "night"] as const;

export type Daypart = (typeof dayparts)[number];

export function daypartFromHour(hour: number): Daypart {
  if (hour >= 5 && hour < 12) {
    return "morning";
  }
  if (hour >= 12 && hour < 17) {
    return "afternoon";
  }
  if (hour >= 17 && hour < 22) {
    return "evening";
  }
  return "night";
}

export function hourInZone(timeZone: string, now = new Date()): number {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return Number(hour) % 24;
}
